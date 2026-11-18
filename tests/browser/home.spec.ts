import { test, expect } from '@playwright/test';
import {
  LEAPWARD,
  SITE_AUTHOR_ID,
  SITE_AUTHOR_URL,
  SITE_DESCRIPTION,
} from '../../src/data/site';

test('home offers the six principles and direct guidance paths', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: 'HELM', exact: true }),
  ).toBeVisible();
  const principles = page.locator('.principles-grid a');
  await expect(principles).toHaveCount(6);
  await principles
    .filter({ hasText: 'Agents Execute, Humans Are Accountable' })
    .click();
  await expect(
    page.locator('#principle-3-agents-execute-humans-are-accountable'),
  ).toBeVisible();
  await page.goBack();
  await page
    .locator('#guides')
    .getByRole('link', { name: /Read the Practitioner Guide/ })
    .click();
  await expect(page.locator('#the-operating-loop')).toBeVisible();
});

test('the proposal example remains keyboard accessible without JavaScript', async ({
  browser,
  browserName,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4322/#work');
  const example = page.locator('#work');
  await example.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(example).toHaveAttribute('open', '');
  await expect(
    example.getByText('The sales lead remains responsible for the proposal.'),
  ).toBeVisible();
  await expect(example.getByText(/cannot send it/)).toBeVisible();
  // WebKit's default macOS preference uses Option-Tab to include links.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(
    example.getByRole('link', { name: /Read about delegation and review/ }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#the-human-agent-boundary')).toBeVisible();
  await context.close();
});

test('optional Leapward support remains readable on mobile without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto('/');
  const support = page.locator('#applying-helm');
  await expect(
    support.getByRole('heading', { name: 'Help applying HELM' }),
  ).toBeVisible();
  await expect(support).toContainText(
    'guides are available to use independently',
  );
  await expect(
    support.getByRole('link', { name: 'Explore Leapward' }),
  ).toHaveAttribute('href', LEAPWARD.url);
  await expect(page.locator('.hero')).not.toContainText(LEAPWARD.name);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    SITE_DESCRIPTION,
  );
  await expect(
    page.locator('footer .creator-attribution a').first(),
  ).toHaveAttribute('href', SITE_AUTHOR_URL);
  await expect(
    page.locator('footer .creator-attribution a').last(),
  ).toHaveAttribute('href', LEAPWARD.url);
  const schemaBlocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const framework = schemaBlocks
    .map((block) => JSON.parse(block))
    .find((schema) => schema['@type'] === 'CreativeWork');
  expect(framework.creator['@id']).toBe(SITE_AUTHOR_ID);
  expect(framework.creator.worksFor['@id']).toBe(LEAPWARD.id);
  expect(framework).not.toHaveProperty('publisher');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.goto('/foundation');
  await expect(page.locator('footer .creator-attribution')).toContainText(
    'Created by Firas Kafri',
  );
  await expect(
    page.locator('footer .creator-attribution a').last(),
  ).toHaveAttribute('href', LEAPWARD.url);
  await context.close();
});
