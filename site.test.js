import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {allowed} from './routes.js';

const pageRoutes = [
  '/',
  '/app/',
  '/about.html',
  '/guides/',
  '/guides/rule-of-thirds.html',
  '/guides/level-horizon.html',
  '/guides/on-device-object-detection.html',
];

test('every marketing and app page route maps to an HTML page with a canonical URL', async () => {
  for (const route of pageRoutes) {
    const file = allowed[route];
    assert.ok(file, `${route} is allowlisted`);
    const html = await readFile(new URL(file, import.meta.url), 'utf8');
    assert.match(html, /<title>[^<]+<\/title>/, `${route} has a title`);
    assert.match(html, /<link rel="canonical" href="https:\/\/vj-madhu-dath\.github\.io\/camera-butler\//, `${route} has a canonical URL`);
  }
});

test('camera app assets and local object-detection files stay allowlisted', () => {
  for (const route of [
    '/style.css',
    '/site.css',
    '/app.js',
    '/guidance.js',
    '/vision-geometry.js',
    '/detector-worker.js',
    '/scene.svg',
    '/samples/cats_and_dogs.jpg',
    '/models/efficientdet_lite0.tflite',
    '/vendor/mediapipe/vision_bundle.mjs',
    '/vendor/mediapipe/wasm/vision_wasm_internal.wasm',
  ]) {
    assert.ok(allowed[route], `${route} remains allowlisted`);
  }
});

test('sitemap lists every page route and robots.txt points to it', async () => {
  const sitemap = await readFile(new URL('sitemap.xml', import.meta.url), 'utf8');
  const robots = await readFile(new URL('robots.txt', import.meta.url), 'utf8');
  for (const route of pageRoutes) {
    assert.ok(sitemap.includes(`https://vj-madhu-dath.github.io/camera-butler${route}`), `${route} appears in sitemap`);
  }
  assert.match(robots, /Sitemap: https:\/\/vj-madhu-dath\.github\.io\/camera-butler\/sitemap\.xml/);
  assert.ok(allowed['/sitemap.xml']);
  assert.ok(allowed['/robots.txt']);
});

test('nested camera app references resolve to the root-hosted assets', async () => {
  const html = await readFile(new URL('app/index.html', import.meta.url), 'utf8');
  const app = await readFile(new URL('app.js', import.meta.url), 'utf8');
  assert.match(html, /href="\.\.\/style\.css"/);
  assert.match(html, /src="\.\.\/app\.js"/);
  assert.match(html, /src="\.\.\/scene\.svg"/);
  assert.match(app, /new Worker\('\.\.\/detector-worker\.js'\)/);
  assert.match(app, /\.\.\/samples\/cats_and_dogs\.jpg/);
});
