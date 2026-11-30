const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const test = require('node:test');
require('reflect-metadata');
const ts = require('typescript');
const { NestFactory } = require('@nestjs/core');
const { Module: NestModule, Logger } = require('@nestjs/common');
const { FileService } = require('@lark-apaas/fullstack-nestjs-core');

const fontPath = process.env.KELING_FONT_SOURCE || path.resolve(__dirname, '../../../../../assets/fonts/STZHONGS.woff2');
const font = fs.readFileSync(fontPath);
const fontHash = '0451629e411c5b66319cd1558adb59eb9e0660fe07c5537ec7356254823a61c5';
assert.equal(crypto.createHash('sha256').update(font).digest('hex'), fontHash, 'Use the reviewed font asset');
Logger.overrideLogger(false);

function loadController(filename, exported) {
  const full = path.join(__dirname, filename);
  const output = ts.transpileModule(fs.readFileSync(full, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, experimentalDecorators: true, emitDecoratorMetadata: true },
  }).outputText;
  const mod = new Module(full, module);
  mod.filename = full;
  mod.paths = Module._nodeModulePaths(path.dirname(full));
  mod._compile(output, full);
  return mod.exports[exported];
}
const ArtworkController = loadController('artwork.controller.ts', 'ArtworkController');
const FontController = loadController('font.controller.ts', 'FontController');
const ReleaseController = loadController('release.controller.ts', 'ReleaseController');
const DownloadController = loadController('download.controller.ts', 'DownloadController');

async function fixture(run, overrides = {}) {
  const calls = [];
  const fake = { from(bucket) { return {
    async createSignedUrl(asset, seconds) {
      calls.push({ method: 'sign', bucket, asset, seconds });
      if (overrides.sign) return overrides.sign();
      return 'https://example.invalid/public-art.webp';
    },
    async download(asset) {
      calls.push({ method: 'download', bucket, asset });
      return { content: new Blob([overrides.download ? await overrides.download() : font]), metadata: null };
    },
  }; } };
  class TestModule {}
  NestModule({ controllers: [ReleaseController, ArtworkController, FontController, DownloadController], providers: [{ provide: FileService, useValue: fake }] })(TestModule);
  const app = await NestFactory.create(TestModule, { logger: false });
  await app.listen(0, '127.0.0.1');
  try { await run(await app.getUrl(), calls); } finally { await app.close(); }
}

test('artwork routes sign only the reviewed objects and ignore caller paths', async () => {
  await fixture(async (origin, calls) => {
    for (const [name, asset, hash] of [
      ['xingcha_icon', '/1883297758887968.webp', 'd9b2f2037b31d8af55ba8de629e300ff33f81ecdd3ef14fc70008ec60f150a48'],
      ['xuan_orb', '/1883300757148695.webp', '11013dfa2f82e6b079b6d0b45049cc0acad06be47fb0bf90624c7c1f07bf4d26'],
      ['runner_meteor', '/1883300767615011.webp', '66be338a219ec4f95886e468e9b611d36f8cea021bb41da7a63cff089377df69'],
      ['runner_spikes', '/1883300767616003.webp', '7da527884332cb232dc6530ec45af5052b8a3c19512d150137cb632fb963b8b2'],
      ['title_logo', '/1883290622934040.webp', '2413f85cfb4a8f66c5045a84ef61a36cd4042930079badb025e751e4f8667a35'],
      ['app_icon.png', '/1883290619426888.png', 'f73cce2e9f251190deab31e6dfc74637426114e9119d1cbf98e1310961ceaa82'],
      ['title_mascots', '/1882830203673659.webp', 'cb7465ec80df7de393563fe1dc7933fd2867acda31cd8152eb609493b327fd78'],
      ['navigation_arrow', '/1882832922057850.webp', 'b722445a6f11afa60081ef6c92cb3a907acd288df5832e839212c65d398b6107'],
      ['guide_scroll', '/1882902547070985.webp', 'ddb5f0afe6b4545cc062cd18abc0bce73b18fd2b9ec3094209e290bf56a0f695'],
      ['subject_planets', '/1882973251214384.webp', 'ff467a16d12e48b6ccfd6e6314bc8ad85520ab8e12e3591baa158eb78cedac09'],
      ['journey_avatars', '/1883006906073152.webp', '821b7a19866a4e6bcaf78d30e4eb53a23d7f943890c955d188a7025ac750f6ae'],
      ['journey_frames', '/1883006937943079.webp', 'f0ae2a4f2574c131a01515af50dcdde2b2d9f3e4cdae08d3096c5a806ab2943e'],
      ['journey_titles', '/1883006990377047.webp', '12edcd4d4b264ef854038f46893b41fa6bf07223ea4d6e7c831deed3e568e20b'],
      ['journey_furniture', '/1883007013951496.webp', '9f866b5797ddbda31f3181b453c8fd16745133f07bd4b80a52756d6ca76de4fc'],
      ['story_cockpit', '/1883007023176708.webp', 'aaf6a997fe6ecbfee9e69f509c8e002ee2e5fbc0ceeb55b379bb070a89d8a375'],
      ['story_cockpit_mobile', '/1883007023178804.webp', 'e01dd858df3e83d7c7e5e455140f5464d83e25c525a35e0b684097d504c221f3'],
    ]) {
      const response = await fetch(`${origin}/stellar/${name.endsWith('.png') ? name : name + '.webp'}?path=/private-file`, { redirect: 'manual' });
      assert.equal(response.status, 302);
      assert.equal(response.headers.get('location'), 'https://example.invalid/public-art.webp');
      assert.equal(response.headers.get('cache-control'), 'public, max-age=300');
      assert.equal(response.headers.get('x-content-sha256'), hash);
      assert.deepEqual(calls.at(-1), { method: 'sign', bucket: 'bucket_aadk4xawzf4xg', asset, seconds: 3600 });
    }
  });
});

test('unlisted artwork and fonts never request storage', async () => {
  await fixture(async (origin, calls) => {
    for (const relative of ['/stellar/private.webp', '/fonts/private.woff2']) {
      assert.equal((await fetch(origin + relative)).status, 404);
    }
    assert.equal(calls.length, 0);
  });
});

test('Android download signs only the frozen learning state RC2 package and does not cache its redirect', async () => {
  await fixture(async (origin, calls) => {
    const response = await fetch(origin + '/download/android?path=/private-file', { redirect: 'manual' });
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('x-content-sha256'), 'edfc8e50c2da614eed26464ac377c278530df2ab2248b3697d5b6ddcbe51d2ab');
    assert.equal(response.headers.get('location'), 'https://example.invalid/public-art.webp');
    assert.deepEqual(calls, [{ method: 'sign', bucket: 'bucket_aadk4xawzf4xg', asset: '/1883301647305764.apk', seconds: 3600 }]);
  });
});

test('artwork signing failures and unsafe signed URLs return uncached errors', async () => {
  for (const value of ['http://example.invalid/asset', 'https://user:pass@example.invalid/asset', null]) {
    await fixture(async (origin) => {
      const response = await fetch(origin + '/stellar/navigation_arrow.webp', { redirect: 'manual' });
      assert.equal(response.status, 503);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.equal(response.headers.get('location'), null);
    }, { sign() { if (value === null) throw new Error('Signing unavailable'); return value; } });
  }
});

test('font bytes use the fixed object with WOFF2 MIME, public CORS and integrity header', async () => {
  await fixture(async (origin, calls) => {
    const response = await fetch(origin + '/fonts/STZHONGS.woff2?path=/private-file', { headers: { Origin: 'https://example.invalid' } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'font/woff2');
    assert.equal(response.headers.get('content-length'), String(font.length));
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
    assert.equal(response.headers.get('cross-origin-resource-policy'), 'cross-origin');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('cache-control'), 'public, max-age=86400');
    assert.equal(response.headers.get('x-content-sha256'), fontHash);
    assert.equal(response.headers.get('location'), null);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), font);
    assert.deepEqual(calls, [{ method: 'download', bucket: 'bucket_aadk4xawzf4xg', asset: '/1882832924311610.woff2' }]);
  });
});

test('font loading is shared and cached, with conditional GET and HEAD support', async () => {
  await fixture(async (origin, calls) => {
    const url = origin + '/fonts/STZHONGS.woff2';
    const responses = await Promise.all([fetch(url), fetch(url)]);
    assert.deepEqual(responses.map(response => response.status), [200, 200]);
    await Promise.all(responses.map(response => response.arrayBuffer()));
    const conditional = await fetch(url, { headers: { 'If-None-Match': `W/"${fontHash}"` } });
    assert.equal(conditional.status, 304);
    assert.equal((await conditional.arrayBuffer()).byteLength, 0);
    assert.equal(conditional.headers.get('etag'), `"${fontHash}"`);
    const head = await fetch(url, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(head.headers.get('content-length'), String(font.length));
    assert.equal((await head.arrayBuffer()).byteLength, 0);
    assert.equal(calls.length, 1);
  });
});

test('font size and hash mismatches are rejected without caching', async () => {
  const corrupt = Buffer.from(font);
  corrupt[corrupt.length - 1] ^= 1;
  for (const value of [font.subarray(0, 8), corrupt]) {
    await fixture(async (origin) => {
      const response = await fetch(origin + '/fonts/STZHONGS.woff2');
      assert.equal(response.status, 503);
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.match(response.headers.get('content-type'), /application\/json/);
      assert.notEqual(response.headers.get('etag'), `"${fontHash}"`);
      assert.equal(response.headers.get('x-content-sha256'), null);
    }, { download() { return value; } });
  }
});

test('a failed font download does not prevent a successful retry', async () => {
  let attempts = 0;
  await fixture(async (origin, calls) => {
    const url = origin + '/fonts/STZHONGS.woff2';
    assert.equal((await fetch(url)).status, 503);
    const response = await fetch(url);
    assert.equal(response.status, 200);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), font);
    assert.equal(calls.length, 2);
  }, { download() { if (++attempts === 1) throw new Error('Storage temporarily unavailable'); return font; } });
});

test('version checks use the verified published APK without a GitHub network dependency', async () => {
  await fixture(async (origin, calls) => {
    for (const code of [44,45]) {
      const r=await fetch(origin+'/api/app/version?versionCode='+code);
      const value=await r.json();
      assert.equal(r.status,200); assert.equal(value.success,true);
      assert.equal(value.latestVersion.versionCode,45);
      assert.equal(value.latestVersion.fileSize,89604029);
      assert.equal(value.latestVersion.sha256,'edfc8e50c2da614eed26464ac377c278530df2ab2248b3697d5b6ddcbe51d2ab');
      assert.equal(value.needUpdate,code<45); assert.equal(value.forceUpdate,false);
      assert.equal(r.headers.get('cache-control'),'no-store');
    }
    assert.equal(calls.length,0);
  });
});
