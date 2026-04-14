import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display login page', async ({ page }) => {
    await expect(page).toHaveURL(/.*login/)
    await expect(page.locator('.login-container')).toBeVisible()
    await expect(page.locator('input[name="username"]')).toBeVisible()
    await expect(page.locator('input[name="password"]')).toBeVisible()
  })

  test('should validate username field', async ({ page }) => {
    const usernameInput = page.locator('input[name="username"]')
    await usernameInput.fill('invaliduser')
    await usernameInput.blur()

    await page.waitForTimeout(500)
    const hasError = await page.locator('.el-form-item__error').count() > 0
    expect(hasError).toBeTruthy()
  })

  test('should validate password field length', async ({ page }) => {
    const passwordInput = page.locator('input[name="password"]')
    await passwordInput.fill('123')
    await passwordInput.blur()

    await page.waitForTimeout(500)
    const errorCount = await page.locator('.el-form-item__error').count()
    expect(errorCount).toBeGreaterThan(0)
  })

  test('should toggle password visibility', async ({ page }) => {
    const passwordInput = page.locator('input[name="password"]')
    const toggleButton = page.locator('.show-pwd')

    await passwordInput.fill('secret123')

    const initialType = await passwordInput.getAttribute('type')
    expect(initialType).toBe('password')

    await toggleButton.click()
    const afterClickType = await passwordInput.getAttribute('type')
    expect(afterClickType).not.toBe('password')

    await toggleButton.click()
    const finalType = await passwordInput.getAttribute('type')
    expect(finalType).toBe('password')
  })
})
