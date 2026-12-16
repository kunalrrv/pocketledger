import { test, expect } from '@playwright/test'
import { pbkdf2 } from '../src/auth/auth'

// A signed-in test user, injected before the app loads so each test starts on the dashboard.
const TEST_USER = { email: 'test@pocketledger.app', name: 'Test User' }
const SESSION = { userId: 'u-e2e', name: 'Test User', email: TEST_USER.email, guest: false }

test.beforeEach(async ({ page }) => {
  await page.addInitScript(
    ([user, session]) => {
      localStorage.setItem('pocketledger.users.v1', JSON.stringify({ [user.email]: user }))
      localStorage.setItem('pocketledger.session.v1', JSON.stringify(session))
    },
    [{ ...TEST_USER, id: 'u-e2e', salt: 'e2e-salt', hash: pbkdf2('testpass1234', 'e2e-salt') }, SESSION],
  )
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

test('sign up, sign out and sign in with the new account', async ({ browser }) => {
  const page = await (await browser.newContext()).newPage()
  await page.goto('/pocketledger/')
  await expect(page.getByText('Create account')).toBeVisible()

  // sign up
  await page.getByRole('button', { name: 'Create account' }).first().click()
  await page.locator('#auth-name').fill('Demo User')
  await page.locator('#auth-email').fill('demo@pocketledger.app')
  await page.locator('#auth-password').fill('demo-pass-123')
  await page.getByRole('button', { name: 'Create account' }).last().click()
  await expect(page.getByText('Transactions')).toBeVisible()

  // sign out lands back on the auth screen
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByText('Sign in', { exact: true }).first()).toBeVisible()

  // sign in with the account just created
  await page.locator('#auth-email').fill('demo@pocketledger.app')
  await page.locator('#auth-password').fill('demo-pass-123')
  await page.getByRole('button', { name: 'Sign in' }).last().click()
  await expect(page.getByText('Transactions')).toBeVisible()

  // wrong password is rejected
  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.locator('#auth-email').fill('demo@pocketledger.app')
  await page.locator('#auth-password').fill('wrong-pass-999')
  await page.getByRole('button', { name: 'Sign in' }).last().click()
  await expect(page.getByText('Incorrect password.')).toBeVisible()
})

test('guest mode opens the app without an account', async ({ browser }) => {
  const page = await (await browser.newContext()).newPage()
  await page.goto('/pocketledger/')
  await page.getByRole('button', { name: 'Explore without an account' }).click()
  await expect(page.getByText('Transactions')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()
})
