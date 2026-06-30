import { test, expect } from '@playwright/test';

test.describe('Aurora Basic E2E', () => {
  test('home page loads with correct title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Aurora/);
  });

  test('home page shows videos', async ({ page }) => {
    await page.goto('/');
    // Wait for the video grid to appear
    await page.waitForSelector('.home__grid', { timeout: 10000 });
    const videoCards = await page.locator('.video-card').count();
    expect(videoCards).toBeGreaterThan(0);
  });

  test('category filter works', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.home__cats');
    const categoryButtons = await page.locator('.home__cat').count();
    expect(categoryButtons).toBeGreaterThan(0);
    // Click first non-active category
    const firstCat = page.locator('.home__cat').nth(1);
    await firstCat.click();
    await expect(firstCat).toHaveClass(/home__cat--active/);
  });

  test('navigation to explore page', async ({ page }) => {
    await page.goto('/explore');
    await expect(page).toHaveURL(/\/explore/);
    const heading = page.locator('h1');
    await expect(heading).toContainText(/Explore/i);
  });

  test('search input exists', async ({ page }) => {
    await page.goto('/');
    const searchInput = page.locator('input[type="search"]');
    await expect(searchInput).toBeVisible();
  });

  test('sidebar navigation links exist', async ({ page }) => {
    await page.goto('/');
    const sidebar = page.locator('.sidebar');
    const links = await sidebar.locator('a, button').count();
    expect(links).toBeGreaterThan(5);
  });

  test('language switcher exists in header', async ({ page }) => {
    await page.goto('/');
    // LanguageSwitcher renders a button with a flag emoji
    const langBtn = page.locator('.header__right button').filter({ hasText: /🇺🇸|🇸🇦/ });
    await expect(langBtn).toBeVisible();
  });

  test('sign in button exists', async ({ page }) => {
    await page.goto('/');
    const signInBtn = page.locator('button').filter({ hasText: /Sign In/i });
    await expect(signInBtn).toBeVisible();
  });

  test('clicking sign in opens auth modal', async ({ page }) => {
    await page.goto('/');
    const signInBtn = page.locator('button').filter({ hasText: /Sign In/i });
    await signInBtn.click();
    await expect(page.locator('[role="dialog"]')).toBeVisible();
  });

  test('profile page shows sign in prompt', async ({ page }) => {
    await page.goto('/profile');
    // Should show sign-in prompt when not logged in
    await expect(page.locator('button').filter({ hasText: /Sign In/i })).toBeVisible();
  });
});
