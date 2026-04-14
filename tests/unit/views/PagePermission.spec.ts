import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import VueRouter from 'vue-router'
import ElementUI from 'element-ui'
import PagePermission from '@/views/permission/page.vue'
import SwitchRoles from '@/views/permission/components/SwitchRoles.vue'

const localVue = createLocalVue()
localVue.use(VueRouter)
localVue.use(ElementUI)

const router = new VueRouter({
  routes: [
    { path: '/permission/index', name: 'Permission' }
  ]
})

jest.mock('@/store/modules/user', () => ({
  UserModule: {
    roles: ['admin'],
    ChangeRoles: jest.fn()
  }
}))

describe('PagePermission.vue', () => {
  let wrapper: Wrapper<PagePermission & { [key: string]: any }>

  const createWrapper = (options = {}) => {
    return mount(PagePermission, {
      localVue,
      router,
      stubs: {
        'switch-roles': SwitchRoles
      },
      ...options
    })
  }

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('Component Rendering', () => {
    it('should render page container', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.app-container').exists()).toBe(true)
    })

    it('should render SwitchRoles component', () => {
      wrapper = createWrapper()
      expect(wrapper.findComponent(SwitchRoles).exists()).toBe(true)
    })
  })

  describe('Role Switching', () => {
    it('should handle role change', async () => {
      wrapper = createWrapper()
      const pushSpy = jest.spyOn(wrapper.vm.$router, 'push').mockImplementation()

      wrapper.vm.handleRolesChange()

      expect(pushSpy).toHaveBeenCalled()
      expect(pushSpy.mock.calls[0][0]).toMatchObject({
        path: '/permission/index'
      })

      pushSpy.mockRestore()
    })

    it('should handle router error gracefully', async () => {
      wrapper = createWrapper()
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation()
      
      jest.spyOn(wrapper.vm.$router, 'push').mockRejectedValue(new Error('Navigation cancelled'))

      wrapper.vm.handleRolesChange()
      await wrapper.vm.$nextTick()

      expect(consoleSpy).toHaveBeenCalled()
      consoleSpy.mockRestore()
    })
  })
})

describe('SwitchRoles.vue', () => {
  let wrapper: Wrapper<SwitchRoles & { [key: string]: any }>

  const createWrapper = (options = {}) => {
    return mount(SwitchRoles, {
      localVue,
      mocks: {
        $t: (key: string) => key
      },
      ...options
    })
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('Component Rendering', () => {
    it('should render role switch container', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.roles-switch').exists()).toBe(true)
    })

    it('should render hint text', () => {
      wrapper = createWrapper()
      expect(wrapper.text()).toContain('permission.roles')
    })

    it('should render radio buttons for roles', () => {
      wrapper = createWrapper()
      const radios = wrapper.findAll('.el-radio')
      expect(radios.length).toBe(2)
    })
  })

  describe('Role Selection', () => {
    it('should have admin role option', () => {
      wrapper = createWrapper()
      expect(wrapper.text()).toContain('admin')
    })

    it('should have editor role option', () => {
      wrapper = createWrapper()
      expect(wrapper.text()).toContain('editor')
    })

    it('should emit change event on role switch', async () => {
      wrapper = createWrapper()
      
      const radio = wrapper.findAll('.el-radio').at(1)
      await radio.trigger('click')

      expect(wrapper.emitted('change')).toBeTruthy()
    })

    it('should switch role value', async () => {
      wrapper = createWrapper()
      
      wrapper.vm.role = 'editor'
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.role).toBe('editor')
    })
  })

  describe('Current Role Display', () => {
    it('should display current role', () => {
      wrapper = createWrapper()
      expect(wrapper.vm.role).toBeDefined()
    })

    it('should default to admin role', () => {
      wrapper = createWrapper()
      expect(wrapper.vm.role).toBe('admin')
    })
  })
})
