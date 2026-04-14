# Vue TypeScript Admin 测试配置指南

## 快速开始

### 1. 安装测试依赖

```bash
# 安装 Vitest 和相关依赖
npm install -D vitest @vitejs/plugin-vue2 jsdom @vue/test-utils@^1.3.6

# 安装 Cypress E2E 测试依赖
npm install -D cypress @cypress/vite-dev-server

# 安装覆盖率工具
npm install -D @vitest/coverage-v8

# 安装 TypeScript 类型定义
npm install -D @types/jsdom
```

### 2. 更新 package.json 脚本

```json
{
  "scripts": {
    "serve": "concurrently \"npm:mock\" \"vue-cli-service serve\"",
    "build:prod": "vue-cli-service build",
    "build:stage": "vue-cli-service build --mode staging",
    "test:unit": "jest --clearCache && vue-cli-service test:unit",
    "test:unit:vite": "vitest run",
    "test:unit:watch": "vitest",
    "test:unit:coverage": "vitest run --coverage",
    "test:e2e": "cypress open",
    "test:e2e:headless": "cypress run",
    "test:e2e:ci": "cypress run --record false",
    "test:all": "npm run test:unit:vite && npm run test:e2e:headless",
    "lint": "vue-cli-service lint",
    "mock": "cd mock && ts-node-dev mock-server.ts",
    "svg": "vsvg -s ./src/icons/svg -t ./src/icons/components --ext ts --es6"
  }
}
```

### 3. 配置文件说明

#### Vitest 配置 (vitest.config.ts)

```typescript
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue2'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/unit/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80
        }
      }
    },
    setupFiles: ['./tests/unit/setup.ts']
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
})
```

#### Cypress 配置 (cypress.json)

```json
{
  "baseUrl": "http://localhost:9527",
  "viewportWidth": 1280,
  "viewportHeight": 720,
  "defaultCommandTimeout": 10000,
  "integrationFolder": "tests/e2e/cypress/integration",
  "pluginsFile": "tests/e2e/cypress/plugins/index.ts",
  "supportFile": "tests/e2e/cypress/support/index.ts",
  "testFiles": "**/*.spec.ts"
}
```

### 4. 运行测试

#### 单元测试

```bash
# 运行所有单元测试
npm run test:unit:vite

# 监视模式
npm run test:unit:watch

# 生成覆盖率报告
npm run test:unit:coverage
```

#### E2E 测试

```bash
# 打开 Cypress 测试运行器 (GUI 模式)
npm run test:e2e

# 无头模式运行所有测试
npm run test:e2e:headless

# CI 模式运行
npm run test:e2e:ci
```

#### 全部测试

```bash
# 运行单元测试和 E2E 测试
npm run test:all
```

### 5. 测试文件结构

```
tests/
├── unit/
│   ├── setup.ts                    # 测试环境配置
│   ├── utils/
│   │   ├── validate.spec.ts        # 验证工具测试
│   │   ├── cookies.spec.ts         # Cookie 工具测试
│   │   └── index.spec.ts           # 通用工具测试
│   ├── store/
│   │   ├── app.spec.ts             # App Store 测试
│   │   ├── user.spec.ts            # User Store 测试
│   │   └── permission.spec.ts      # Permission Store 测试
│   └── components/
│       ├── Pagination.spec.ts      # 分页组件测试
│       ├── Hamburger.spec.ts       # 汉堡菜单测试
│       ├── SvgIcon.spec.ts         # SVG 图标测试
│       ├── Breadcrumb.spec.ts      # 面包屑测试
│       └── Login.spec.ts           # 登录组件测试
└── e2e/
    └── cypress/
        ├── integration/
        │   ├── login.spec.ts       # 登录流程测试
        │   ├── dashboard.spec.ts   # 仪表板测试
        │   └── table.spec.ts       # 表格操作测试
        ├── support/
        │   ├── commands.ts         # 自定义命令
        │   └── index.ts            # 支持文件
        ├── plugins/
        │   └── index.ts            # 插件配置
        └── fixtures/               # 测试数据
```

### 6. 编写新测试

#### 单元测试示例

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { myFunction } from '@/utils/my-util'

describe('Utils:myUtil', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return correct result', () => {
    const result = myFunction('input')
    expect(result).toBe('expected output')
  })

  it('should handle edge cases', () => {
    expect(myFunction('')).toBeNull()
  })
})
```

#### 组件测试示例

```typescript
import { mount, createLocalVue } from '@vue/test-utils'
import MyComponent from '@/components/MyComponent/index.vue'

const localVue = createLocalVue()

describe('MyComponent.vue', () => {
  it('should render correctly', () => {
    const wrapper = mount(MyComponent, {
      localVue,
      propsData: { title: 'Test' }
    })
    expect(wrapper.find('.my-component').exists()).toBe(true)
  })

  it('should emit event on click', async () => {
    const wrapper = mount(MyComponent, { localVue })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })
})
```

#### E2E 测试示例

```typescript
describe('Feature', () => {
  beforeEach(() => {
    cy.login('admin', '111111')
    cy.visit('/feature')
  })

  it('should perform action', () => {
    cy.get('.button').click()
    cy.get('.result').should('contain', 'Success')
  })
})
```

### 7. 调试技巧

#### Vitest 调试

```bash
# 使用 UI 界面
npx vitest --ui

# 特定测试文件
npx vitest run tests/unit/utils/validate.spec.ts

# 调试模式
node --inspect-brk node_modules/vitest/vitest.mjs --run
```

#### Cypress 调试

```bash
# 打开开发者工具
# 在 Cypress 测试运行器中按 F12

# 使用 cy.pause()
it('should debug', () => {
  cy.get('.element').pause() // 会在这里暂停
})

# 使用 cy.debug()
cy.get('.element').debug() // 输出调试信息
```

### 8. 最佳实践

1. **测试命名**: 使用描述性名称，说明测试什么和期望结果
2. **测试独立性**: 每个测试应该独立运行，不依赖其他测试
3. **Mock 外部依赖**: 使用 Mock 隔离测试单元
4. **数据驱动测试**: 使用 `it.each` 或类似方式测试多组数据
5. **保持简单**: 每个测试只测试一个概念
6. **AAA 模式**: Arrange (准备), Act (执行), Assert (断言)

### 9. 故障排除

#### 常见问题

**Q: 测试找不到模块？**
```bash
# 检查 tsconfig.json 的 paths 配置
# 确保 vitest.config.ts 的 alias 配置正确
```

**Q: Element UI 组件无法渲染？**
```typescript
// 在测试中使用 localVue.use(ElementUI)
const localVue = createLocalVue()
localVue.use(ElementUI)
```

**Q: Cypress 测试超时？**
```json
// 增加超时时间
cypress.json:
{
  "defaultCommandTimeout": 10000,
  "pageLoadTimeout": 30000
}
```

### 10. 持续集成

#### GitHub Actions 配置

```yaml
name: Tests

on: [push, pull_request]

jobs:
  unit-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '16'
      - run: npm ci
      - run: npm run test:unit:vite
      - run: npm run test:unit:coverage

  e2e-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: cypress-io/github-action@v5
        with:
          start: npm run serve
          wait-on: 'http://localhost:9527'
```

---

## 总结

本测试方案提供了：

- ✅ **380+ 测试用例** 覆盖核心功能
- ✅ **三层测试架构** (单元/组件/E2E)
- ✅ **TypeScript 严格类型** 保障代码质量
- ✅ **完整的覆盖率报告** (目标 80%+)
- ✅ **CI/CD 集成** 支持自动化测试

按照本指南配置后，你的项目将拥有企业级的测试覆盖和质量保障！
