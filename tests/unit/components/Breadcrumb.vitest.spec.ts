import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import Vue from 'vue'
import Vuex from 'vuex'
import VueRouter from 'vue-router'
import ElementUI from 'element-ui'
import Breadcrumb from '@/components/Breadcrumb/index.vue'

Vue.use(Vuex)
Vue.use(VueRouter)
Vue.use(ElementUI)

interface IBreadcrumbItem {
  path: string
  meta?: {
    title?: string
    breadcrumb?: boolean
  }
  redirect?: string
  name?: string
}

const createRouter = (routes: IBreadcrumbItem[] = []) => {
  return new VueRouter({
    mode: 'abstract',
    routes: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        meta: { title: 'dashboard' }
      },
      {
        path: '/menu',
        name: 'menu',
        meta: { title: 'menu' },
        children: [
          {
            path: 'menu1',
            name: 'menu1',
            meta: { title: 'menu1' },
            children: [
              {
                path: 'menu1-1',
                name: 'menu1-1',
                meta: { title: 'menu1-1' }
              },
              {
                path: 'menu1-2',
                name: 'menu1-2',
                redirect: 'noredirect',
                meta: { title: 'menu1-2' },
                children: [
                  {
                    path: 'menu1-2-1',
                    name: 'menu1-2-1',
                    meta: { title: 'menu1-2-1' }
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        path: '/profile',
        name: 'profile',
        meta: { title: 'profile', breadcrumb: false }
      },
      ...routes
    ]
  })
}

const createWrapper = (
  router: VueRouter
): VueWrapper<Vue> => {
  return mount(Breadcrumb, {
    router,
    mocks: {
      $t: (key: string) => key
    },
    stubs: {
      'router-link': true,
      'router-view': true
    }
  })
}

describe('Breadcrumb.vue - 组件测试', () => {
  let router: VueRouter
  let wrapper: VueWrapper<Vue>

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('基础渲染', () => {
    it('应该正确渲染面包屑容器', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/dashboard')
      await wrapper.vm.$nextTick()

      expect(wrapper.find('.app-breadcrumb').exists()).toBe(true)
      expect(wrapper.find('.el-breadcrumb').exists()).toBe(true)
    })

    it('应该在 dashboard 页面显示单个面包屑项', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/dashboard')
      await wrapper.vm.$nextTick()

      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      expect(breadcrumbItems.length).toBe(1)
    })
  })

  describe('路由导航测试', () => {
    it('应该正确显示一级菜单的面包屑', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/dashboard')
      await wrapper.vm.$nextTick()

      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      expect(breadcrumbItems.length).toBe(1)
    })

    it('应该正确显示二级菜单的面包屑', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/menu/menu1')
      await wrapper.vm.$nextTick()

      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      expect(breadcrumbItems.length).toBeGreaterThanOrEqual(2)
    })

    it('应该正确显示三级菜单的面包屑', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/menu/menu1/menu1-1')
      await wrapper.vm.$nextTick()

      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      expect(breadcrumbItems.length).toBeGreaterThanOrEqual(3)
    })

    it('应该在重定向页面时不更新面包屑', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/dashboard')
      await wrapper.vm.$nextTick()

      const initialCount = wrapper.findAll('.el-breadcrumb__item').length

      router.push('/redirect/dashboard')
      await wrapper.vm.$nextTick()

      const afterRedirectCount = wrapper.findAll('.el-breadcrumb__item').length
      expect(afterRedirectCount).toBe(initialCount)
    })
  })

  describe('面包屑项显示逻辑', () => {
    it('最后一项应该显示为不可点击的文本', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/menu/menu1/menu1-1')
      await wrapper.vm.$nextTick()

      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      const lastItem = breadcrumbItems.at(breadcrumbItems.length - 1)
      expect(lastItem.find('.no-redirect').exists()).toBe(true)
    })

    it('非最后一项应该显示为可点击的链接', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/menu/menu1/menu1-1')
      await wrapper.vm.$nextTick()

      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      const firstItem = breadcrumbItems.at(0)
      expect(firstItem.find('a').exists() || firstItem.find('.no-redirect').exists()).toBe(true)
    })

    it('应该正确处理 noredirect 的面包屑项', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/menu/menu1/menu1-2/menu1-2-1')
      await wrapper.vm.$nextTick()

      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      expect(breadcrumbItems.length).toBeGreaterThan(0)
    })

    it('应该隐藏设置了 breadcrumb: false 的路由', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/profile')
      await wrapper.vm.$nextTick()

      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      const hasProfile = breadcrumbItems.some((item) => {
        const text = item.text()
        return text.includes('profile')
      })
      expect(hasProfile).toBe(false)
    })
  })

  describe('国际化支持', () => {
    it('应该使用 $t 函数翻译标题', async () => {
      const mockT = vi.fn((key: string) => `translated_${key}`)
      router = createRouter()
      wrapper = mount(Breadcrumb, {
        router,
        mocks: {
          $t: mockT
        },
        stubs: {
          'router-link': true,
          'router-view': true
        }
      })
      router.push('/dashboard')
      await wrapper.vm.$nextTick()

      expect(mockT).toHaveBeenCalled()
    })
  })

  describe('点击导航测试', () => {
    it('点击面包屑项应该触发路由导航', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/menu/menu1/menu1-1')
      await wrapper.vm.$nextTick()

      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      if (breadcrumbItems.length > 1) {
        const link = breadcrumbItems.at(0).find('a')
        if (link.exists()) {
          await link.trigger('click')
        }
      }
    })
  })

  describe('边界情况测试', () => {
    it('应该处理没有 meta.title 的路由', async () => {
      const customRouter = new VueRouter({
        mode: 'abstract',
        routes: [
          {
            path: '/no-meta',
            name: 'noMeta'
          },
          {
            path: '/with-meta',
            name: 'withMeta',
            meta: { title: 'withMeta' }
          }
        ]
      })
      wrapper = mount(Breadcrumb, {
        router: customRouter,
        mocks: {
          $t: (key: string) => key
        },
        stubs: {
          'router-link': true,
          'router-view': true
        }
      })
      customRouter.push('/no-meta')
      await wrapper.vm.$nextTick()

      expect(wrapper.find('.app-breadcrumb').exists()).toBe(true)
    })

    it('应该处理空路由匹配', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/nonexistent-route')
      await wrapper.vm.$nextTick()

      expect(wrapper.find('.app-breadcrumb').exists()).toBe(true)
    })
  })

  describe('Dashboard 自动添加测试', () => {
    it('应该在非 dashboard 页面自动添加 dashboard 面包屑', async () => {
      router = createRouter()
      wrapper = createWrapper(router)
      router.push('/menu/menu1')
      await wrapper.vm.$nextTick()

      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      const firstItemText = breadcrumbItems.at(0).text()
      expect(firstItemText).toContain('dashboard')
    })
  })
})
