import { mount, createLocalVue } from '@vue/test-utils'
import VueRouter from 'vue-router'
import ElementUI from 'element-ui'
import VueI18n from 'vue-i18n'
import Login from '@/views/login/index.vue'
import { UserModule } from '@/store/modules/user'

const localVue = createLocalVue()
localVue.use(VueRouter)
localVue.use(ElementUI)
localVue.use(VueI18n)

const i18n = new VueI18n({
  locale: 'zh',
  messages: {
    zh: {
      login: {
        title: '系统登录',
        username: '账号',
        password: '密码',
        logIn: '登录',
        any: '随便填',
        thirdparty: '第三方登录',
        thirdpartyTips: '本地不能模拟，请结合自己业务进行模拟！！！'
      }
    }
  }
})

// Mock store module
jest.mock('@/store/modules/user', () => ({
  UserModule: {
    Login: jest.fn()
  }
}))

// Mock validate util
jest.mock('@/utils/validate', () => ({
  isValidUsername: jest.fn((username: string) => ['admin', 'editor'].includes(username.trim()))
}))

describe('Login.vue', () => {
  const createWrapper = (options = {}) => {
    return mount(Login, {
      localVue,
      i18n,
      mocks: {
        $t: (key: string) => key,
        $route: {
          query: {}
        },
        $router: {
          push: jest.fn()
        }
      },
      stubs: {
        'svg-icon': true,
        'lang-select': true,
        'social-sign': true
      },
      ...options
    })
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render login container', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.login-container').exists()).toBe(true)
    })

    it('should render login form', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.login-form').exists()).toBe(true)
    })

    it('should render title', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.title').exists()).toBe(true)
    })

    it('should render username input', () => {
      const wrapper = createWrapper()
      const usernameInput = wrapper.find('input[name="username"]')
      expect(usernameInput.exists()).toBe(true)
    })

    it('should render password input', () => {
      const wrapper = createWrapper()
      const passwordInput = wrapper.find('input[name="password"]')
      expect(passwordInput.exists()).toBe(true)
    })

    it('should render login button', () => {
      const wrapper = createWrapper()
      const loginButton = wrapper.find('button[type="primary"]')
      expect(loginButton.exists()).toBe(true)
    })

    it('should render tips section', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.tips').exists()).toBe(true)
    })
  })

  describe('Initial State', () => {
    it('should have default username', () => {
      const wrapper = createWrapper()
      expect((wrapper.vm as any).loginForm.username).toBe('admin')
    })

    it('should have default password', () => {
      const wrapper = createWrapper()
      expect((wrapper.vm as any).loginForm.password).toBe('111111')
    })

    it('should have password type initially set to password', () => {
      const wrapper = createWrapper()
      expect((wrapper.vm as any).passwordType).toBe('password')
    })

    it('should have loading initially set to false', () => {
      const wrapper = createWrapper()
      expect((wrapper.vm as any).loading).toBe(false)
    })
  })

  describe('Form Validation', () => {
    it('should validate username', async () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any
      
      // Test valid username
      const validCallback = jest.fn()
      vm.validateUsername({}, 'admin', validCallback)
      expect(validCallback).toHaveBeenCalledWith()

      // Test invalid username
      const invalidCallback = jest.fn()
      vm.validateUsername({}, 'invalid', invalidCallback)
      expect(invalidCallback).toHaveBeenCalledWith(expect.any(Error))
    })

    it('should validate password length', async () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any
      
      // Test valid password (>= 6 chars)
      const validCallback = jest.fn()
      vm.validatePassword({}, '123456', validCallback)
      expect(validCallback).toHaveBeenCalledWith()

      // Test invalid password (< 6 chars)
      const invalidCallback = jest.fn()
      vm.validatePassword({}, '12345', invalidCallback)
      expect(invalidCallback).toHaveBeenCalledWith(expect.any(Error))
    })

    it('should have login rules defined', () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any
      
      expect(vm.loginRules).toBeDefined()
      expect(vm.loginRules.username).toBeDefined()
      expect(vm.loginRules.password).toBeDefined()
    })
  })

  describe('Password Visibility Toggle', () => {
    it('should toggle password visibility', async () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any

      expect(vm.passwordType).toBe('password')

      vm.showPwd()
      await wrapper.vm.$nextTick()

      expect(vm.passwordType).toBe('')

      vm.showPwd()
      await wrapper.vm.$nextTick()

      expect(vm.passwordType).toBe('password')
    })

    it('should show eye icon based on password type', async () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any
      
      // Initially password type
      expect(vm.passwordType).toBe('password')
      
      // Toggle to text
      vm.showPwd()
      await wrapper.vm.$nextTick()
      expect(vm.passwordType).toBe('')
    })
  })

  describe('Caps Lock Detection', () => {
    it('should detect caps lock on', () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any

      const event = { key: 'A' } as KeyboardEvent
      vm.checkCapslock(event)

      expect(vm.capsTooltip).toBe(true)
    })

    it('should detect caps lock off with lowercase', () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any

      const event = { key: 'a' } as KeyboardEvent
      vm.checkCapslock(event)

      expect(vm.capsTooltip).toBe(false)
    })

    it('should handle non-letter keys', () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any

      const event = { key: 'Enter' } as KeyboardEvent
      vm.checkCapslock(event)

      expect(vm.capsTooltip).toBe(false)
    })

    it('should handle null key', () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any

      const event = { key: null } as unknown as KeyboardEvent
      vm.checkCapslock(event)

      expect(vm.capsTooltip).toBe(false)
    })
  })

  describe('Login Action', () => {
    it('should call UserModule.Login on form submit', async () => {
      const wrapper = createWrapper()
      const mockLogin = jest.fn().mockResolvedValue(undefined)
      ;(UserModule.Login as jest.Mock) = mockLogin

      const vm = wrapper.vm as any
      vm.loginForm = { username: 'admin', password: '111111' }

      // Mock form validation
      const mockValidate = jest.fn((callback) => callback(true))
      vm.$refs.loginForm = { validate: mockValidate }

      await vm.handleLogin()

      expect(mockLogin).toHaveBeenCalledWith({ username: 'admin', password: '111111' })
    })

    it('should set loading state during login', async () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any

      // Mock form validation
      const mockValidate = jest.fn((callback) => callback(true))
      vm.$refs.loginForm = { validate: mockValidate }

      const loginPromise = vm.handleLogin()
      
      expect(vm.loading).toBe(true)
      
      await loginPromise
    })

    it('should not login when form validation fails', async () => {
      const wrapper = createWrapper()
      const mockLogin = jest.fn()
      ;(UserModule.Login as jest.Mock) = mockLogin

      const vm = wrapper.vm as any

      // Mock form validation to fail
      const mockValidate = jest.fn((callback) => callback(false))
      vm.$refs.loginForm = { validate: mockValidate }

      const result = await vm.handleLogin()

      expect(mockLogin).not.toHaveBeenCalled()
      expect(result).toBe(false)
    })

    it('should redirect after successful login', async () => {
      const pushMock = jest.fn()
      const wrapper = createWrapper({
        mocks: {
          $t: (key: string) => key,
          $route: { query: { redirect: '/dashboard' } },
          $router: { push: pushMock }
        }
      })

      const vm = wrapper.vm as any
      const mockValidate = jest.fn((callback) => callback(true))
      vm.$refs.loginForm = { validate: mockValidate }

      await vm.handleLogin()

      expect(pushMock).toHaveBeenCalledWith(expect.objectContaining({
        path: '/dashboard'
      }))
    })
  })

  describe('Third Party Login', () => {
    it('should show dialog when third party button is clicked', async () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any

      expect(vm.showDialog).toBe(false)

      const button = wrapper.find('.thirdparty-button')
      await button.trigger('click')

      expect(vm.showDialog).toBe(true)
    })
  })

  describe('Route Handling', () => {
    it('should extract redirect from route query', () => {
      const wrapper = createWrapper({
        mocks: {
          $t: (key: string) => key,
          $route: {
            query: { redirect: '/profile', other: 'value' }
          },
          $router: { push: jest.fn() }
        }
      })

      const vm = wrapper.vm as any
      expect(vm.redirect).toBe('/profile')
      expect(vm.otherQuery).toEqual({ other: 'value' })
    })

    it('should handle empty route query', () => {
      const wrapper = createWrapper({
        mocks: {
          $t: (key: string) => key,
          $route: { query: {} },
          $router: { push: jest.fn() }
        }
      })

      const vm = wrapper.vm as any
      expect(vm.redirect).toBeUndefined()
      expect(vm.otherQuery).toEqual({})
    })
  })

  describe('getOtherQuery', () => {
    it('should filter out redirect from query', () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any

      const query = { redirect: '/home', tab: 'settings', id: '123' }
      const result = vm.getOtherQuery(query)

      expect(result).toEqual({ tab: 'settings', id: '123' })
      expect(result).not.toHaveProperty('redirect')
    })

    it('should return empty object when only redirect exists', () => {
      const wrapper = createWrapper()
      const vm = wrapper.vm as any

      const query = { redirect: '/home' }
      const result = vm.getOtherQuery(query)

      expect(result).toEqual({})
    })
  })
})
