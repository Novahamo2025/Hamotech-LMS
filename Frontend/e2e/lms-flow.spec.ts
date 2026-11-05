import { test, expect } from '@playwright/test';

test.describe('HAMOTECH LMS End-to-End Suite', () => {
  test('Landing page loads and displays course syllabus for enrolled student', async ({ page }) => {
    await page.goto('/courses/crs_py_101/syllabus');
    await expect(page.locator('text=Full Stack Python & Enterprise AI Engineering')).toBeVisible();
    await expect(page.locator('text=Curriculum & Topic Syllabus')).toBeVisible();
  });

  test('Can navigate to 3-Column Topic Learning Reader', async ({ page }) => {
    await page.goto('/courses/crs_py_101/learn/top_11');
    await expect(page.locator('h2', { hasText: 'For Loops, Range() and Iterables in Python' })).toBeVisible();
    const editorTab = page.locator('button:has-text("Code Editor")');
    if (await editorTab.isVisible()) {
      await editorTab.click();
    }
    await expect(page.locator('text=Run Code & Test Cases').first()).toBeVisible();
  });

  test('Multi-language switching works in topic reader', async ({ page }) => {
    await page.goto('/courses/crs_py_101/learn/top_11');
    await page.click('button[aria-label="Select learning language"]');
    await page.click('text=తెలుగు');
    await expect(page.locator('h2', { hasText: 'పైథాన్ లో ఫర్ లూప్స్' })).toBeVisible();
  });

  test('MCQ Practice Center displays 20 sets', async ({ page }) => {
    await page.goto('/courses/crs_py_101/assessments/mcq');
    await expect(page.locator('text=Module 2: MCQ Practice Center (20 Sets)').first()).toBeVisible();
    await expect(page.locator('text=SET #01').first()).toBeVisible();
    await expect(page.locator('text=SET #20').first()).toBeVisible();
  });

  test('Educational mini games load and are interactive', async ({ page }) => {
    await page.goto('/courses/crs_py_101/games');
    await expect(page.locator('h1', { hasText: 'Educational Mini Coding Games' })).toBeVisible();
    await expect(page.locator('text=Predict Output').first()).toBeVisible();
  });

  test('Protected routes block unauthorized trainer portal access for students', async ({ page }) => {
    // With default student role, navigating to trainer dashboard redirects to syllabus
    await page.goto('/trainer/dashboard');
    await expect(page).toHaveURL(/syllabus/);
  });
});
