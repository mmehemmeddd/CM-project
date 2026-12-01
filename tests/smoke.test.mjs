import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');

test('Production build outputs all required PWA, SEO, and app shell files', () => {
  const required = [
    'index.html',
    'manifest.webmanifest',
    'sw.js',
    'robots.txt',
    'sitemap.xml',
    'favicon.svg',
    path.join('icons', 'icon-192.png'),
    path.join('icons', 'icon-512.png'),
  ];

  for (const rel of required) {
    const full = path.join(distDir, rel);
    assert.ok(fs.existsSync(full), `Missing production build artifact: ${rel}`);
  }
});

test('dist/index.html contains valid SEO meta tags, manifest link, and root mount', () => {
  const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  assert.ok(html.includes('<div id="root"></div>'));
  assert.ok(html.includes('rel="manifest"'));
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('name="twitter:card"'));
});
