import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/pocketledger/')
  await expect(page.getByText('PocketLedger')).toBeVisible()
})

test('shows the four stat cards', async ({ page }) => {
  await expect(page.getByText('Income').first()).toBeVisible()
  await expect(page.getByText('Expenses').first()).toBeVisible()
  await expect(page.getByText('Net saved').first()).toBeVisible()
  await expect(page.getByText('Top spend').first()).toBeVisible()
})

test('adds a transaction end to end', async ({ page }) => {
  await page.getByRole('main').getByRole('button', { name: '+ Add' }).click()
  const form = page.locator('form')
  await form.locator('#pl-desc').fill('E2E test expense')
  await form.locator('#pl-amount').fill('777')
  await form.locator('#pl-cat').selectOption('groceries')
  await form.getByRole('button', { name: 'Add transaction' }).click()
  await expect(page.getByText('E2E test expense')).toBeVisible()
  await page.reload()
  // persisted in localStorage, survives a reload
  await expect(page.getByText('E2E test expense')).toBeVisible()
})

test('search filters the transaction list', async ({ page }) => {
  // seed data is date-dependent; add a known entry first so the search is deterministic
  await page.getByRole('main').getByRole('button', { name: '+ Add' }).click()
  const form = page.locator('form')
  await form.locator('#pl-desc').fill('Moonrock probe')
  await form.locator('#pl-amount').fill('42')
  await form.locator('#pl-cat').selectOption('groceries')
  await form.getByRole('button', { name: 'Add transaction' }).click()
  await expect(page.getByText('Moonrock probe')).toBeVisible()

  await page.getByPlaceholder('Search descriptions').fill('moonrock')
  await expect(page.getByText('Moonrock probe')).toBeVisible()
  await expect(page.getByText('1 entry this month')).toBeVisible()
})

test('currency settings change the displayed symbol', async ({ page }) => {
  await page.getByLabel('Settings').click()
  await page.locator('#currency-select').selectOption('USD')
  await expect(page.getByText('$242,410')).toBeVisible()
  await page.locator('#currency-select').selectOption('INR')
  await expect(page.getByText('₹2,42,410')).toBeVisible()
})
