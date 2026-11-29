const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { packagePdfWorker } = require('../../../scripts/prepare-miaoda.cjs');
const esbuild = require(require.resolve('esbuild', { paths: [path.resolve(__dirname, '../../web')] }));

function textPdf(text) {
  const stream = text ? `BT /F1 12 Tf 50 750 Td (${text}) Tj ET` : '';
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`];
  let source = '%PDF-1.4\n'; const offsets = [];
  objects.forEach((object, index) => { offsets.push(Buffer.byteLength(source)); source += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = Buffer.byteLength(source);
  source += 'xref\n0 6\n0000000000 65535 f \n' + offsets.map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
  return Buffer.from(source + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`).toString('base64');
}

test('hosted PDF worker has its own runtime dependency after main-only dependency pruning', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'keling-pdf-package-'));
  try {
    // This directory has no ancestor application node_modules. A child process also
    // avoids the test runner's ts-node preload and development NODE_PATH masking omissions.
    const vendor = path.join(directory, 'dist/vendor');
    await packagePdfWorker(vendor);
    await esbuild.build({ entryPoints: [path.resolve(__dirname, '../src/learning/materials.ts')],
      outfile: path.join(vendor, 'materials.cjs'), bundle: true, platform: 'node', format: 'cjs', target: 'node22' });
    assert.ok(fs.existsSync(path.join(vendor, 'pdf-runtime/dist/pdfjs.mjs')));
    assert.ok(fs.existsSync(path.join(vendor, 'pdf-runtime/package.json')));
    assert.equal(fs.existsSync(path.join(vendor, 'node_modules')), false);
    assert.match(fs.readFileSync(path.join(vendor, 'pdfWorker.js'), 'utf8'), /require\("\.\/pdf-runtime\/dist\/index\.cjs"\)/);
    fs.writeFileSync(path.join(directory, 'fixtures.json'), JSON.stringify({
      valid: textPdf('Target remains in the closed interval'), empty: textPdf(''),
      damaged: Buffer.from('%PDF-1.4\nnot a PDF object').toString('base64'),
    }));
    const child = spawnSync(process.execPath, ['-e', `
      const assert = require('node:assert/strict');
      const fs = require('node:fs');
      const {parseMaterial} = require('./dist/vendor/materials.cjs');
      const fixture = require('./fixtures.json');
      (async () => {
        const result = await parseMaterial({title:'PDF fixture',format:'PDF',pdfBase64:fixture.valid});
        assert.match(result.content, /Target remains in the closed interval/);
        assert.equal(result.spans[0].page, 1);
        assert.equal(result.parseStatus, 'READY');
        await assert.rejects(() => parseMaterial({title:'Empty',format:'PDF',pdfBase64:fixture.empty}), {code:'NO_TEXT'});
        await assert.rejects(() => parseMaterial({title:'Damaged',format:'PDF',pdfBase64:fixture.damaged}), {code:'PDF_PARSE_FAILED'});
        // Reproduce the deployed dependency omission using the actual bundled worker.
        fs.renameSync('./dist/vendor/pdf-runtime', './dist/vendor/pdf-runtime-unavailable');
        const unavailable = error => {
          assert.equal(error.code, 'NOT_CONFIGURED');
          assert.equal(error.status, 503);
          assert.equal(error.message, 'PDF 解析组件尚未就绪，请稍后重试。');
          assert.ok(!JSON.stringify(error).includes('pdf-runtime'));
          return true;
        };
        await assert.rejects(() => parseMaterial({title:'Missing runtime',format:'PDF',pdfBase64:fixture.valid}), unavailable);
        // A real dynamic import raises ERR_MODULE_NOT_FOUND; no upstream text leaks.
        fs.writeFileSync('./dist/vendor/pdfWorker.js', 'import("private-missing-pdf-component");');
        await assert.rejects(() => parseMaterial({title:'Missing ESM runtime',format:'PDF',pdfBase64:fixture.valid}), unavailable);
        fs.writeFileSync('./dist/vendor/pdfWorker.js', 'throw new Error("PRIVATE_WORKER_DETAIL api_key=secret");');
        await assert.rejects(() => parseMaterial({title:'Unknown worker error',format:'PDF',pdfBase64:fixture.valid}), error => {
          assert.equal(error.code, 'PDF_PARSE_FAILED');
          assert.equal(error.message, 'PDF 无法解析，请使用未加密的文字 PDF。');
          assert.ok(!JSON.stringify(error).includes('PRIVATE_WORKER_DETAIL'));
          assert.ok(!error.message.includes('secret'));
          return true;
        });
        console.log('ISOLATED_PDF_RUNTIME_PASSED');
      })().catch(error => { console.error(error); process.exitCode = 1; });
    `], { cwd: directory, encoding: 'utf8', env: { ...process.env, NODE_PATH: '', NODE_OPTIONS: '' }, timeout: 60_000 });
    assert.ifError(child.error);
    assert.equal(child.status, 0, child.stderr + child.stdout);
    assert.match(child.stdout, /ISOLATED_PDF_RUNTIME_PASSED/);
  } finally {
    const relative = path.relative(os.tmpdir(), directory);
    assert.ok(relative.startsWith('keling-pdf-package-') && !relative.includes(path.sep));
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
