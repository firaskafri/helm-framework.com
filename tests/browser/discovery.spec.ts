import { test, expect } from '@playwright/test';

test('homepage design remains indexable and the temporary preview is removed', async ({
  page,
  request,
}) => {
  await page.goto('/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://helmframework.com/',
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'index, follow, max-image-preview:large',
  );
  await expect(
    page.locator('link[rel="alternate"][type="text/markdown"]'),
  ).toHaveAttribute('href', '/index.md');
  await expect(page.locator('.hero .full-name')).toContainText(
    'Human-first Execution',
  );
  const markdown = await request.get('/index.md');
  expect(await markdown.text()).toContain(
    'License: https://creativecommons.org/licenses/by/4.0/',
  );
  expect(await markdown.text()).toContain(
    'The sales lead remains responsible for the proposal.',
  );
  expect((await request.get('/updated-design')).status()).toBe(404);
  expect((await request.get('/updated-design/')).status()).toBe(404);
});

test('published pages expose readable guidance and local fonts without JavaScript', async ({
  browser,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'chromium',
    'Static discovery is identical across engines.',
  );
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const externalFonts: string[] = [];
  page.on('request', (request) => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(request.url()))
      externalFonts.push(request.url());
  });
  await page.goto('/practitioners');
  await page.evaluate(() => document.fonts.ready);
  expect(externalFonts).toEqual([]);
  const markdownPath = await page
    .locator('link[rel="alternate"][type="text/markdown"]')
    .getAttribute('href');
  const markdown = await context.request.get(markdownPath!);
  expect(markdown.status()).toBe(200);
  expect(markdown.headers()['content-type']).toContain('text/markdown');
  const text = await markdown.text();
  expect(text).toContain('Source: https://helmframework.com/practitioners');
  expect(text).toContain('drafting a customer proposal');
  expect(text).toContain('/software-technology');
  expect(text).not.toContain('#### Decentralized Handoff');
  const software = await context.request.get('/software-technology/index.md');
  expect(software.status()).toBe(200);
  expect(await software.text()).toContain('#### Decentralized Handoff');
  expect(text).not.toContain('Table of contents');
  const index = await context.request.get('/llms.txt');
  expect(index.status()).toBe(200);
  expect(index.headers()['content-type']).toContain('text/plain');
  expect(await index.text()).toContain(
    `https://helmframework.com${markdownPath}`,
  );
  expect(await index.text()).toContain(
    'https://helmframework.com/software-technology/index.md',
  );
  const imageUrl = await page
    .locator('meta[property="og:image"]')
    .getAttribute('content');
  const image = await context.request.get(new URL(imageUrl!).pathname);
  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toBe('image/png');
  const body = await image.body();
  expect(body.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(body.readUInt32BE(16)).toBe(1200);
  expect(body.readUInt32BE(20)).toBe(630);
  await context.close();
});
