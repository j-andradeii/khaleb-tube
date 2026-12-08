/**
 * Smoke specs: public pages render and the signed-in area redirects to sign-in.
 * Navigation only: no form is submitted against a real API (the home catalog is mocked).
 */

import { expect, test } from '@playwright/test';
import { mockCatalog } from './fixtures/kids';

test('home page renders the kids top bar', async ({ page }) => {
  await mockCatalog(page);
  await page.goto('/');
  await expect(page.getByRole('search')).toBeVisible();
  await expect(page.getByRole('timer')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Grown-ups' })).toBeVisible();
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
