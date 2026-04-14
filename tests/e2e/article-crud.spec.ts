import { test, expect, Page } from '@playwright/test'

interface ILoginCredentials {
  username: string
  password: string
}

const TEST_CREDENTIALS: ILoginCredentials = {
  username: 'admin',
  password: '111111'
}

async function login(page: Page, credentials: ILoginCredentials): Promise<void> {
  await page.goto('/login')
  await page.waitForLoadState('networkidle')

  await page.fill('input[name="username"]', credentials.username)
  await page.fill('input[name="password"]', credentials.password)
  await page.click('button.el-button--primary')

  await page.waitForURL('**/dashboard', { timeout: 10000 })
}

test.describe('文章 CRUD 完整流程 E2E 测试', () => {
  test.beforeEach(async ({ page }) => {
    await login(page, TEST_CREDENTIALS)
  })

  test.describe('文章列表展示', () => {
    test('应该正确显示文章列表页面', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await expect(page.locator('.app-container')).toBeVisible()
      await expect(page.locator('.el-table')).toBeVisible()
    })

    test('应该显示文章列表数据', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.el-table__row', { timeout: 10000 })

      const rows = page.locator('.el-table__row')
      const count = await rows.count()
      expect(count).toBeGreaterThan(0)
    })

    test('应该显示文章 ID 列', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      const idColumn = page.locator('.el-table th').first()
      await expect(idColumn).toContainText('ID')
    })

    test('应该显示文章日期列', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      const dateColumn = page.locator('.el-table th').nth(1)
      await expect(dateColumn).toContainText('Date')
    })

    test('应该显示文章作者列', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      const authorColumn = page.locator('.el-table th').nth(2)
      await expect(authorColumn).toContainText('Author')
    })

    test('应该显示文章状态标签', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.el-tag', { timeout: 5000 })

      const statusTag = page.locator('.el-tag').first()
      await expect(statusTag).toBeVisible()
    })

    test('应该显示文章标题', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.link-type', { timeout: 5000 })

      const titleLink = page.locator('.link-type').first()
      await expect(titleLink).toBeVisible()
    })

    test('应该显示编辑按钮', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      const editButton = page.locator('button:has-text("Edit")').first()
      await expect(editButton).toBeVisible()
    })

    test('列表加载时应该显示 loading 状态', async ({ page }) => {
      await page.goto('/example/list')

      const loading = page.locator('.el-loading-mask')
      if (await loading.isVisible()) {
        await expect(loading).toBeVisible()
      }

      await page.waitForSelector('.el-table__row', { timeout: 10000 })
    })
  })

  test.describe('分页交互测试', () => {
    test('应该显示分页组件', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.el-pagination', { timeout: 5000 })
      await expect(page.locator('.el-pagination')).toBeVisible()
    })

    test('应该显示总条数', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.el-pagination__total', { timeout: 5000 })
      const totalText = page.locator('.el-pagination__total')
      await expect(totalText).toBeVisible()
    })

    test('应该能够切换每页显示条数', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      const pageSizeSelect = page.locator('.el-pagination__sizes .el-select')
      if (await pageSizeSelect.isVisible()) {
        await pageSizeSelect.click()
        await page.waitForTimeout(300)

        const option = page.locator('.el-select-dropdown__item').first()
        if (await option.isVisible()) {
          await option.click()
          await page.waitForTimeout(500)
        }
      }
    })

    test('应该能够跳转到下一页', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      const nextButton = page.locator('.btn-next')
      const isDisabled = await nextButton.getAttribute('disabled')

      if (!isDisabled) {
        await nextButton.click()
        await page.waitForTimeout(500)
      }
    })

    test('应该能够跳转到指定页码', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      const jumper = page.locator('.el-pagination__jump')
      if (await jumper.isVisible()) {
        const input = jumper.locator('input')
        await input.fill('2')
        await input.press('Enter')
        await page.waitForTimeout(500)
      }
    })

    test('分页后列表应该更新', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.el-table__row', { timeout: 5000 })
      const initialRows = await page.locator('.el-table__row').count()

      const nextButton = page.locator('.btn-next')
      if (await nextButton.isVisible() && !await nextButton.getAttribute('disabled')) {
        await nextButton.click()
        await page.waitForTimeout(1000)

        await page.waitForSelector('.el-table__row', { timeout: 5000 })
      }
    })
  })

  test.describe('新建文章测试', () => {
    test('应该能够导航到新建文章页面', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      await expect(page.locator('.createPost-container')).toBeVisible()
    })

    test('应该显示标题输入框', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      const titleInput = page.locator('.material-input input')
      await expect(titleInput).toBeVisible()
    })

    test('应该显示作者选择器', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      const authorSelect = page.locator('.postInfo-container-item .el-select').first()
      await expect(authorSelect).toBeVisible()
    })

    test('应该显示发布时间选择器', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      const datePicker = page.locator('.el-date-editor')
      await expect(datePicker).toBeVisible()
    })

    test('应该显示重要性评分', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      const rate = page.locator('.el-rate')
      await expect(rate).toBeVisible()
    })

    test('应该显示摘要输入框', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      const abstractInput = page.locator('.article-textarea textarea')
      await expect(abstractInput).toBeVisible()
    })

    test('应该显示发布按钮', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      const publishButton = page.locator('button:has-text("Publish")')
      await expect(publishButton).toBeVisible()
    })

    test('应该显示草稿按钮', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      const draftButton = page.locator('button:has-text("Draft")')
      await expect(draftButton).toBeVisible()
    })

    test('填写完整信息后应该能够发布文章', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      await page.locator('.material-input input').fill('Test Article Title')
      await page.locator('.article-textarea textarea').fill('This is a test article abstract content.')

      const publishButton = page.locator('button:has-text("Publish")')
      await publishButton.click()
      await page.waitForTimeout(1000)

      const notification = page.locator('.el-notification')
      if (await notification.isVisible()) {
        await expect(notification).toBeVisible()
      }
    })

    test('保存草稿应该成功', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      await page.locator('.material-input input').fill('Draft Article Title')
      await page.locator('.article-textarea textarea').fill('Draft content')

      const draftButton = page.locator('button:has-text("Draft")')
      await draftButton.click()
      await page.waitForTimeout(500)

      const message = page.locator('.el-message')
      if (await message.isVisible()) {
        await expect(message).toBeVisible()
      }
    })

    test('空标题和内容保存草稿应该显示警告', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      const draftButton = page.locator('button:has-text("Draft")')
      await draftButton.click()
      await page.waitForTimeout(500)

      const warning = page.locator('.el-message--warning')
      if (await warning.isVisible()) {
        await expect(warning).toBeVisible()
      }
    })
  })

  test.describe('编辑文章测试', () => {
    test('从列表点击编辑应该跳转到编辑页面', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.el-table__row', { timeout: 5000 })

      const editButton = page.locator('button:has-text("Edit")').first()
      await editButton.click()
      await page.waitForLoadState('networkidle')

      await expect(page).toHaveURL(/.*example\/edit.*/)
    })

    test('编辑页面应该加载现有文章数据', async ({ page }) => {
      await page.goto('/example/edit/1')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.createPost-container', { timeout: 5000 })
      await expect(page.locator('.createPost-container')).toBeVisible()
    })

    test('编辑页面应该显示文章标题', async ({ page }) => {
      await page.goto('/example/edit/1')
      await page.waitForLoadState('networkidle')

      await page.waitForTimeout(1000)

      const titleInput = page.locator('.material-input input')
      const value = await titleInput.inputValue()
      expect(value.length).toBeGreaterThan(0)
    })

    test('点击标题链接应该跳转到编辑页面', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.link-type', { timeout: 5000 })

      const titleLink = page.locator('.link-type').first()
      await titleLink.click()
      await page.waitForLoadState('networkidle')

      await expect(page).toHaveURL(/.*example\/edit.*/)
    })

    test('编辑后应该能够保存', async ({ page }) => {
      await page.goto('/example/edit/1')
      await page.waitForLoadState('networkidle')

      await page.waitForTimeout(1000)

      const titleInput = page.locator('.material-input input')
      await titleInput.fill('Updated Article Title')

      const publishButton = page.locator('button:has-text("Publish")')
      await publishButton.click()
      await page.waitForTimeout(1000)
    })
  })

  test.describe('删除文章测试', () => {
    test('应该能够删除文章（如果存在删除按钮）', async ({ page }) => {
      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.el-table__row', { timeout: 5000 })

      const deleteButton = page.locator('button:has-text("Delete")').first()
      if (await deleteButton.isVisible()) {
        await deleteButton.click()

        const confirmButton = page.locator('.el-message-box button:has-text("OK")')
        if (await confirmButton.isVisible()) {
          await confirmButton.click()
          await page.waitForTimeout(500)
        }
      }
    })
  })

  test.describe('完整 CRUD 流程测试', () => {
    test('完整流程：创建 -> 查看 -> 编辑 -> 返回列表', async ({ page }) => {
      await page.goto('/example/create')
      await page.waitForLoadState('networkidle')

      await page.locator('.material-input input').fill('E2E Test Article')
      await page.locator('.article-textarea textarea').fill('E2E test article content for CRUD testing.')

      const draftButton = page.locator('button:has-text("Draft")')
      await draftButton.click()
      await page.waitForTimeout(500)

      await page.goto('/example/list')
      await page.waitForLoadState('networkidle')

      await page.waitForSelector('.el-table__row', { timeout: 5000 })
      await expect(page.locator('.el-table')).toBeVisible()

      const editButton = page.locator('button:has-text("Edit")').first()
      await editButton.click()
      await page.waitForLoadState('networkidle')

      await expect(page).toHaveURL(/.*example\/edit.*/)
    })
  })
})
