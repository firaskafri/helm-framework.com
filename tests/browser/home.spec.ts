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
  await expect(
    example.getByText('The sales lead remains responsible for the proposal.'),
  ).toBeVisible();
  await expect(example.getByText(/cannot send it/)).toBeVisible();
  await example.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(example.getByText(/cannot send it/)).toBeHidden();
  await page.keyboard.press('Enter');
  // WebKit's default macOS preference uses Option-Tab to include links.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(
    example.getByRole('link', { name: /Follow the proposal/ }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/practitioners#the-operating-loop$/);
  await expect(page.locator('article h2').first()).toHaveId(
    'the-operating-loop',
  );
  await expect(
    page.getByText('Illustrative example: drafting a customer proposal.'),
  ).toBeVisible();
  await context.close();
});

test('Find your role leads to published Software & Technology guides', async ({
  page,
}) => {
  await page.goto('/#roles');
  const roles = page.locator('#roles');
  await expect(
    roles.getByRole('heading', { name: 'Find your role' }),
  ).toBeVisible();
  await expect(
    roles.getByRole('link', { name: 'Software & Technology' }),
  ).toHaveAttribute('href', '/software-technology');
  for (const [name, slug] of [
    ['Software Engineer', 'software-engineer'],
    ['Product Manager', 'product-manager'],
    ['Product Designer', 'product-designer'],
  ]) {
    await expect(
      roles.getByRole('link', { name, exact: true }),
    ).toHaveAttribute('href', `/roles/${slug}`);
  }
  await roles
    .getByRole('link', { name: 'See all available role guides' })
    .click();
  const available = page.getByRole('region', {
    name: 'Software & Technology',
    exact: true,
  });
  await expect(available.locator('a[href^="/roles/"]')).toHaveCount(8);
  await expect(
    available.getByRole('link', { name: 'Software & Technology guide' }),
  ).toHaveAttribute('href', '/software-technology');
});

test.describe('planned role guides without JavaScript', () => {
  test.use({ javaScriptEnabled: false, reducedMotion: 'reduce' });

  for (const path of ['/#roles', '/roles']) {
    test(`${path} explains each unlinked guide on hover, focus and print`, async ({
      page,
      browserName,
    }) => {
      await page.goto(path);
      const list = page.getByRole('list', { name: 'Planned role guides' });
      await expect(list.getByRole('link')).toHaveCount(0);
      const advance = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
      for (const name of ['Sales', 'Account Management', 'Content Writing']) {
        const item = list.getByRole('listitem', { name, exact: true });
        const status = item.getByText('Coming soon', { exact: true });
        await expect(item).toHaveAccessibleDescription('Coming soon');
        await expect(status).toBeHidden();
        await item.hover();
        await expect(status).toBeVisible();
        await page.mouse.move(0, 0);
        await expect(status).toBeHidden();
      }
      // The three statuses precede the exercise link in keyboard order.
      const exercise = page.getByRole('link', {
        name: 'shared-skill exercise',
      });
      await exercise.focus();
      for (const item of (await list.getByRole('listitem').all()).reverse()) {
        await page.keyboard.press(`Shift+${advance}`);
        await expect(item).toBeFocused();
        await expect(item.getByRole('tooltip')).toBeVisible();
      }
      await page.emulateMedia({ media: 'print' });
      await expect(list.getByRole('tooltip')).toHaveCount(3);
      await page.emulateMedia({ media: 'screen' });
      await exercise.click();
      await expect(page).toHaveURL(/\/competencies#examples$/);
      await expect(page.locator('#examples')).toBeVisible();
    });
  }

  test.describe('on a touch screen', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

    test('the guide status is visible without tapping', async ({ page }) => {
      for (const path of ['/#roles', '/roles']) {
        await page.goto(path);
        const list = page.getByRole('list', { name: 'Planned role guides' });
        await list.scrollIntoViewIfNeeded();
        await expect(list.getByRole('tooltip')).toHaveCount(3);
        for (const status of await list.getByRole('tooltip').all()) {
          await expect(status).toBeInViewport();
        }
      }
    });
  });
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
