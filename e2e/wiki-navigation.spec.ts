import { expect, test } from '@playwright/test';

test('clicking an item card opens its article', async ({ page }) => {
  await page.goto('/thornvael/wiki.html#/items');

  const firstItem = page.locator('.wiki-card').first();
  await expect(firstItem).toBeVisible();
  const title = await firstItem.locator('h3').innerText();
  await expect(firstItem).toHaveAttribute('href', /^#\/items\//);

  await firstItem.click();
  await expect(page.locator('.wiki-article h1')).toHaveText(title);
});
