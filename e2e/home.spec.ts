/**
 * Smoke specs: public pages render and the signed-in area redirects to sign-in.
 * Navigation only: no form is submitted against a real API.
 */

import { expect, test } from '@playwright/test';

test('home page renders its heading and links', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
});

test('about page renders', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
});

test('sign-in form shows validation errors on empty submit', async ({ page }) => {
  await page.goto('/signin');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Email is required')).toBeVisible();
});

test('dashboard redirects to sign-in without a session', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/signin\?returnUrl=%2Fdashboard/);
});
