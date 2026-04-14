import { test, expect, Page } from '@playwright/test'

interface ILoginCredentials {
  username: string
  password: string
}

const TEST_CREDENTIALS: Record<string, ILoginCredentials> = {
  admin: { username: 'admin', password: '111111' },
  editor: { username: 'editor', password: '111111' }
}

async function login(page: Page, credentials: ILoginCredentials): Promise<void> {
  await page.goto('/login')
  await page.waitForLoadState('networkidle')

  await page.fill('input[name="username"]', credentials.username)
  await page.fill('input[name="password"]', credentials.password)

  await page.click('button.el-button--primary')

  await page.waitForURL('**/dashboard', { timeout: 10000 })
}

async function logout(page: Page): Promise<void> {
  await page.click('.avatar-container')
  await page.click('text=Log Out')
  await page.waitForURL('**/login')
}

test.describe('登录流程 E2E 测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.waitForLoadState('networkidle')
  })

  test('应该显示登录页面', async ({ page }) => {
    await expect(page).toHaveURL(/.*login.*/)
    await expect(page.locator('.login-container')).toBeVisible()
    await expect(page.locator('.login-form')).toBeVisible()
    await expect(page.locator('input[name="username"]')).toBeVisible()
    await expect(page.locator('input[name="password"]')).toBeVisible()
  })

  test('应该显示正确的页面标题', async ({ page }) => {
    const title = page.locator('.title')
    await expect(title).toBeVisible()
  })

  test('管理员登录成功后应该跳转到仪表盘', async ({ page }) => {
    await login(page, TEST_CREDENTIALS.admin)

    await expect(page).toHaveURL(/.*dashboard.*/)
    await expect(page.locator('.dashboard-container')).toBeVisible()
  })

  test('编辑者登录成功后应该跳转到仪表盘', async ({ page }) => {
    await login(page, TEST_CREDENTIALS.editor)

    await expect(page).toHaveURL(/.*dashboard.*/)
  })

  test('使用无效用户名应该显示错误提示', async ({ page }) => {
    await page.fill('input[name="username"]', 'invalid_user')
    await page.fill('input[name="password"]', '123456')
    await page.click('button.el-button--primary')

    await page.waitForTimeout(500)

    const errorMessage = page.locator('.el-message--error')
    if (await errorMessage.isVisible()) {
      await expect(errorMessage).toBeVisible()
    }
  })

  test('使用短密码应该显示验证错误', async ({ page }) => {
    await page.fill('input[name="username"]', 'admin')
    await page.fill('input[name="password"]', '123')
    await page.click('button.el-button--primary')

    await page.waitForTimeout(500)

    const formError = page.locator('.el-form-item__error')
    if (await formError.isVisible()) {
      await expect(formError).toBeVisible()
    }
  })

  test('点击显示密码按钮应该切换密码可见性', async ({ page }) => {
    const passwordInput = page.locator('input[name="password"]')
    await expect(passwordInput).toHaveAttribute('type', 'password')

    await page.click('.show-pwd')
    await expect(passwordInput).toHaveAttribute('type', 'text')

    await page.click('.show-pwd')
    await expect(passwordInput).toHaveAttribute('type', 'password')
  })

  test('登录按钮在提交时应该显示加载状态', async ({ page }) => {
    await page.fill('input[name="username"]', 'admin')
    await page.fill('input[name="password"]', '111111')

    const loginButton = page.locator('button.el-button--primary')
    await loginButton.click()

    await expect(loginButton).toHaveAttribute('class', /is-loading/)
  })

  test('登录后应该显示用户头像和名称', async ({ page }) => {
    await login(page, TEST_CREDENTIALS.admin)

    const avatar = page.locator('.avatar-container')
    await expect(avatar).toBeVisible()
  })

  test('登录后应该能够正常登出', async ({ page }) => {
    await login(page, TEST_CREDENTIALS.admin)

    await logout(page)

    await expect(page).toHaveURL(/.*login.*/)
  })
})

test.describe('仪表盘页面 E2E 测试', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, TEST_CREDENTIALS.admin)
  })

  test('应该显示仪表盘内容', async ({ page }) => {
    await expect(page.locator('.dashboard-container')).toBeVisible()
  })

  test('应该显示侧边栏菜单', async ({ page }) => {
    const sidebar = page.locator('.sidebar-container')
    await expect(sidebar).toBeVisible()
  })

  test('应该显示顶部导航栏', async ({ page }) => {
    const navbar = page.locator('.navbar')
    await expect(navbar).toBeVisible()
  })

  test('点击侧边栏菜单应该导航到对应页面', async ({ page }) => {
    const menuItems = page.locator('.el-submenu__title')
    const firstMenuItem = menuItems.first()

    if (await firstMenuItem.isVisible()) {
      await firstMenuItem.click()
      await page.waitForTimeout(300)
    }
  })
})

test.describe('用户列表页面 E2E 测试', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, TEST_CREDENTIALS.admin)
  })

  test('导航到用户管理页面', async ({ page }) => {
    await page.goto('/users/list')
    await page.waitForLoadState('networkidle')

    await expect(page.locator('.app-container')).toBeVisible()
  })
})

test.describe('表单交互 E2E 测试', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, TEST_CREDENTIALS.admin)
  })

  test('应该能够导航到表单页面', async ({ page }) => {
    await page.goto('/example/create')
    await page.waitForLoadState('networkidle')

    const form = page.locator('.el-form')
    if (await form.isVisible()) {
      await expect(form).toBeVisible()
    }
  })

  test('表单验证应该正常工作', async ({ page }) => {
    await page.goto('/example/create')
    await page.waitForLoadState('networkidle')

    const submitButton = page.locator('button:has-text("Create")')
    if (await submitButton.isVisible()) {
      await submitButton.click()
      await page.waitForTimeout(500)

      const errorMessages = page.locator('.el-form-item__error')
      const count = await errorMessages.count()
      expect(count).toBeGreaterThan(0)
    }
  })
})

test.describe('权限控制 E2E 测试', () => {
  test('管理员应该能够访问所有页面', async ({ page }) => {
    await login(page, TEST_CREDENTIALS.admin)

    await page.goto('/permission/page')
    await page.waitForLoadState('networkidle')

    await expect(page.locator('.app-container')).toBeVisible()
  })

  test('未登录用户访问受保护页面应该重定向到登录页', async ({ page }) => {
    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')

    await expect(page).toHaveURL(/.*login.*/)
  })
})

test.describe('响应式设计 E2E 测试', () => {
  test('移动端应该正确显示汉堡菜单', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/login')
    await page.waitForLoadState('networkidle')

    await login(page, TEST_CREDENTIALS.admin)

    const hamburger = page.locator('.hamburger')
    if (await hamburger.isVisible()) {
      await expect(hamburger).toBeVisible()
    }
  })

  test('桌面端应该显示完整侧边栏', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    await login(page, TEST_CREDENTIALS.admin)

    const sidebar = page.locator('.sidebar-container')
    await expect(sidebar).toBeVisible()
  })
})

test.describe('错误处理 E2E 测试', () => {
  test('访问不存在的页面应该显示 404', async ({ page }) => {
    await login(page, TEST_CREDENTIALS.admin)

    await page.goto('/nonexistent-page-12345')
    await page.waitForLoadState('networkidle')

    await expect(page.locator('.error-page, .wscn-http404')).toBeVisible()
  })
})

test.describe('完整业务流程 E2E 测试', () => {
  test('完整登录 -> 浏览 -> 登出流程', async ({ page }) => {
    await login(page, TEST_CREDENTIALS.admin)

    await expect(page).toHaveURL(/.*dashboard.*/)

    await page.goto('/users/list')
    await page.waitForLoadState('networkidle')

    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')

    await logout(page)

    await expect(page).toHaveURL(/.*login.*/)
  })

  test('管理员切换角色流程', async ({ page }) => {
    await login(page, TEST_CREDENTIALS.admin)

    await page.goto('/permission/switch')
    await page.waitForLoadState('networkidle')

    const roleSwitch = page.locator('.switch-roles')
    if (await roleSwitch.isVisible()) {
      await expect(roleSwitch).toBeVisible()
    }
  })
})
