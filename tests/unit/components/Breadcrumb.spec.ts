import { mount, createLocalVue } from '@vue/test-utils'
import VueRouter from 'vue-router'
import Vuex from 'vuex'
import ElementUI from 'element-ui'
import Breadcrumb from '@/components/Breadcrumb/index.vue'
import i18n from '@/lang'

const localVue = createLocalVue()
localVue.use(VueRouter)
localVue.use(Vuex)
localVue.use(ElementUI, {
  i18n: (key: string, value: string) => i18n.t(key, value)
})

const routes = [
  {
    path: '/',
    name: 'home',
    children: [{
      path: 'dashboard',
      name: 'dashboard',
      meta: { title: 'Dashboard' }
    }]
  },
  {
    path: '/menu',
    name: 'menu',
    meta: { title: 'Menu' },
    children: [{
      path: 'menu1',
      name: 'menu1',
      meta: { title: 'Menu1' },
      children: [{
        path: 'menu1-1',
        name: 'menu1-1',
        meta: { title: 'Menu1-1' }
      },
      {
        path: 'menu1-2',
        name: 'menu1-2',
        redirect: 'noredirect',
        meta: { title: 'Menu1-2' },
        children: [{
          path: 'menu1-2-1',
          name: 'menu1-2-1',
          meta: { title: 'Menu1-2-1' }
        },
        {
          path: 'menu1-2-2',
          name: 'menu1-2-2'
        }]
      }]
    }]
  }]

describe('Breadcrumb Component', () => {
  let router: VueRouter
  let wrapper: any

  beforeEach(() => {
    router = new VueRouter({ routes })
    wrapper = mount(Breadcrumb, {
      localVue,
      router,
      mocks: {
        $t: (msg: string) => msg
      }
    })
  })

  afterEach(() => {
    wrapper.destroy()
  })

  describe('Route Levels', () => {
    it('should render single breadcrumb for dashboard', async () => {
      router.push('/dashboard')
      await wrapper.vm.$nextTick()
      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      expect(breadcrumbItems.length).toBe(1)
    })

    it('should render two breadcrumbs for normal route', async () => {
      router.push('/menu/menu1')
      await wrapper.vm.$nextTick()
      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      expect(breadcrumbItems.length).toBe(2)
    })

    it('should render four breadcrumbs for nested route', async () => {
      router.push('/menu/menu1/menu1-2/menu1-2-1')
      await wrapper.vm.$nextTick()
      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      expect(breadcrumbItems.length).toBe(4)
    })

    it('should skip routes without meta.title', async () => {
      router.push('/menu/menu1/menu1-2/menu1-2-2')
      await wrapper.vm.$nextTick()
      const breadcrumbItems = wrapper.findAll('.el-breadcrumb__item')
      expect(breadcrumbItems.length).toBe(3)
    })
  })

  describe('Redirect Handling', () => {
    it('should render breadcrumb without link for noredirect routes', async () => {
      router.push('/menu/menu1/menu1-2/menu1-2-1')
      await wrapper.vm.$nextTick()
      const breadcrumbArray = wrapper.findAll('.el-breadcrumb__item')
      const redirectBreadcrumb = breadcrumbArray.at(2)
      const linkCount = redirectBreadcrumb.findAll('a').length
      expect(linkCount).toBe(0)
    })

    it('should render with link for normal routes', async () => {
      router.push('/menu/menu1/menu1-2/menu1-2-2')
      await wrapper.vm.$nextTick()
      const breadcrumbArray = wrapper.findAll('.el-breadcrumb__item')
      const secondBreadcrumb = breadcrumbArray.at(1)
      const href = secondBreadcrumb.find('a').text()
      expect(href).toBeTruthy()
    })
  })

  describe('Last Breadcrumb', () => {
    it('should not have link for last breadcrumb item', async () => {
      router.push('/menu/menu1/menu1-2/menu1-2-1')
      await wrapper.vm.$nextTick()
      const breadcrumbArray = wrapper.findAll('.el-breadcrumb__item')
      const lastBreadcrumb = breadcrumbArray.at(breadcrumbArray.length - 1)
      const linkCount = lastBreadcrumb.findAll('a').length
      expect(linkCount).toBe(0)
    })

    it('should display correct title for last breadcrumb', async () => {
      router.push('/menu/menu1/menu1-1')
      await wrapper.vm.$nextTick()
      const breadcrumbArray = wrapper.findAll('.el-breadcrumb__item')
      const lastBreadcrumb = breadcrumbArray.at(breadcrumbArray.length - 1)
      expect(lastBreadcrumb.text()).toContain('Menu1-1')
    })
  })

  describe('Route Matching', () => {
    it('should filter out routes without title in matched chain', async () => {
      router.push('/menu/menu1/menu1-2/menu1-2-2')
      await wrapper.vm.$nextTick()
      const matchedRoutes = wrapper.vm.matched
      const hasRoutesWithoutTitle = matchedRoutes.some((route: any) => !route.meta || !route.meta.title)
      expect(hasRoutesWithoutTitle).toBe(false)
    })

    it('should include routes with meta.title in matched chain', async () => {
      router.push('/menu/menu1/menu1-1')
      await wrapper.vm.$nextTick()
      const matchedRoutes = wrapper.vm.matched
      expect(matchedRoutes.length).toBeGreaterThan(0)
      matchedRoutes.forEach((route: any) => {
        expect(route.meta && route.meta.title).toBeTruthy()
      })
    })
  })

  describe('isRedirect Function', () => {
    it('should detect noredirect correctly', async () => {
      router.push('/menu/menu1/menu1-2/menu1-2-1')
      await wrapper.vm.$nextTick()
      const matchedRoutes = wrapper.vm.matched
      const redirectRoute = matchedRoutes.find((r: any) => r.redirect === 'noredirect')
      expect(wrapper.vm.isRedirect(redirectRoute)).toBe(true)
    })

    it('should return false for routes without redirect', async () => {
      router.push('/menu/menu1/menu1-1')
      await wrapper.vm.$nextTick()
      const matchedRoutes = wrapper.vm.matched
      matchedRoutes.forEach((route: any) => {
        if (route.path !== 'menu1-2') {
          expect(wrapper.vm.isRedirect(route)).toBe(false)
        }
      })
    })
  })

  describe('getBreadcrumbTitle Function', () => {
    it('should return route title from meta', async () => {
      router.push('/menu/menu1/menu1-1')
      await wrapper.vm.$nextTick()
      const matchedRoutes = wrapper.vm.matched
      const title = wrapper.vm.getBreadcrumbTitle(matchedRoutes[0])
      expect(title).toBeDefined()
      expect(typeof title).toBe('string')
    })
  })

  describe('getBreadcrumbPath Function', () => {
    it('should return correct path for breadcrumb item', async () => {
      router.push('/menu/menu1/menu1-1')
      await wrapper.vm.$nextTick()
      const matchedRoutes = wrapper.vm.matched
      const path = wrapper.vm.getBreadcrumbPath(matchedRoutes[0])
      expect(path).toContain('menu')
    })

    it('should handle nested routes path correctly', async () => {
      router.push('/menu/menu1/menu1-2/menu1-2-1')
      await wrapper.vm.$nextTick()
      const matchedRoutes = wrapper.vm.matched
      matchedRoutes.forEach((route: any, index: number) => {
        const path = wrapper.vm.getBreadcrumbPath(route)
        expect(path).toBeTruthy()
      })
    })
  })
})
