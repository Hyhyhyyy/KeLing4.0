const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const esbuild = require('esbuild');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const built = esbuild.buildSync({ entryPoints: [path.resolve(__dirname, '../src/components/StoryText.tsx')], bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', external: ['react', 'react/jsx-runtime'], loader: { '.css': 'empty' }, write: false });
const context = { module: { exports: {} }, exports: {}, require };
vm.runInNewContext(built.outputFiles[0].text, context);
const { StoryText } = context.module.exports;
const render = (text, highlights) => renderToStaticMarkup(React.createElement(StoryText, { text, highlights }));
test('overlapping phrases prefer longest at same position and preserve repeated text', () => {
  assert.equal(render('星槎载着星槎远行', ['星', '星槎', '星槎', '']), '<strong class="story-emphasis">星槎</strong>载着<strong class="story-emphasis">星槎</strong>远行');
});
test('source HTML is escaped and regexp characters are literal', () => {
  assert.equal(render('<script>x</script> a+b', ['a+b']), '&lt;script&gt;x&lt;/script&gt; <strong class="story-emphasis">a+b</strong>');
});
test('typing partial phrases and unmatched text preserve every character', () => {
  assert.equal(render('登上星', ['星槎']), '登上星');
  assert.equal(render('', ['星槎']), '');
  assert.equal(render('瀛寰', []), '瀛寰');
});
