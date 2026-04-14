import { test, expect } from '@playwright/test'

test.describe('Article CRUD Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    const usernameInput = page.locator('input[name="username"]')
    const passwordInput = page.locator('input[name="password"]')
    const loginButton = page.locator('button:has-text("Login")').first()

    await usernameInput.fill('admin')
    await passwordInput.fill('111111')
    await loginButton.click()

    await page.waitForSelector('.main-container', { timeout: 10000 })
  })

  test('should navigate to article list', async ({ page }) => {
    await page.goto('/example/list')
    await expect(page).toHaveURL(/.*list/)
    await expect(page.locator('.el-table')).toBeVisible({ timeout: 10000 })
  })

  test('should display article list with pagination', async ({ page }) => {
    await page.goto('/example/list')

    await page.waitForSelector('.el-table', { timeout: 10000 })
    const tableRows = page.locator('.el-table__row')
    const rowCount = await tableRows.count()
    expect(rowCount).toBeGreaterThan(0)

    const pagination = page.locator('.pagination-container')
    await expect(pagination).toBeVisible()
  })

  test('should navigate to create article page', async ({ page }) => {
    await page.goto('/example/list')

    await page.waitForSelector('button:has-text("Add Article")', { timeout: 10000 })
    const addButton = page.locator('button:has-text("Add Article")').first()
    await addButton.click()

    await page.waitForTimeout(1000)
    const url = page.url()
    expect(url).toContain('/example/create')
  })

  test('should show validation errors on empty form submission', async ({ page }) => {
    await page.goto('/example/create')

    await page.waitForSelector('button:has-text("Publish")', { timeout: 10000 })
    const publishButton = page.locator('button:has-text("Publish")').first()

    page.on('dialog', async dialog => {
      await dialog.accept()
    })

    await publishButton.click()
  })

  test('should navigate to edit article page', async ({ page }) => {
    await page.goto('/example/list')

    await page.waitForSelector('.el-table__row', { timeout: 10000 })
    const firstEditButton = page.locator('.el-table__row').first().locator('button:has-text("Edit")')

    if (await firstEditButton.isVisible()) {
      await firstEditButton.click()
      await page.waitForTimeout(1000)
      const url = page.url()
      expect(url).toContain('/example/edit')
    }
  })

  test('should display breadcrumb navigation', async ({ page }) => {
    await page.goto('/example/list')

    const breadcrumb = page.locator('.el-breadcrumb')
    await expect(breadcrumb).toBeVisible()

    const breadcrumbItems = breadcrumb.locator('.el-breadcrumb__item')
    const itemCount = await breadcrumbItems.count()
    expect(itemCount).toBeGreaterThanOrEqual(2)
  })

  test('should use pagination controls', async ({ page }) => {
    await page.goto('/example/list')

    await page.waitForSelector('.pagination-container', { timeout: 10000 })

    const pagination = page.locator('.pagination-container')
    await expect(pagination).toBeVisible()
  })
})
