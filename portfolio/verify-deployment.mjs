import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

// Works against a local Wrangler instance or the published origin.
const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:8787/');
assert.ok(['http:', 'https:'].includes(origin.protocol), 'Use an HTTP(S) deployment URL.');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.url().startsWith(origin.origin + '/assets/') && response.status() >= 400) {
      errors.push(`Asset HTTP ${response.status()}: ${new URL(response.url()).pathname}`);
    }
  });
  const response = await page.goto(origin.href, { waitUntil: 'networkidle' });
  assert.equal(response.status(), 200, 'Deployment must serve the built index.');
  const stylesheet = page.locator('link[rel="stylesheet"][href*="/assets/"]');
  assert.ok(await stylesheet.count(), 'Missing compiled CSS: publish dist/, not the source index.html.');
  const css = await page.request.get(new URL(await stylesheet.first().getAttribute('href'), page.url()).href);
  assert.equal(css.status(), 200, 'Compiled CSS must be deployed alongside index.html.');
  assert.match(css.headers()['content-type'], /text\/css/, 'CSS request must not return fallback HTML.');
  await page.getByRole('button', { name: 'Explorar', exact: true }).click({ timeout: 15000 });
  await page.locator('#portfolio[data-game-active][data-mode="exploring"]').waitFor();
  await page.locator('#world canvas').waitFor();
  await page.getByRole('button', { name: 'Projetos', exact: true }).click();
  await page.locator('[data-project="rag"]').click();
  await page.getByRole('dialog', { name: 'Conhecimento conectado' }).waitFor();
  assert.deepEqual(errors, [], 'Deployment must load scripts and 3D chunks without runtime errors.');
  console.log(`PASS ${origin.origin}: compiled CSS, application JS, Three.js scene and project dialog.`);
} finally {
  await browser.close();
}
