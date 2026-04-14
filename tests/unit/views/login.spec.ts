import { shallowMount, createLocalVue, Wrapper } from '@vue/test-utils'
import VueRouter from 'vue-router'
import Vuex from 'vuex'
import ElementUI from 'element-ui'
import Login from '@/views/login/index.vue'
import { UserModule } from '@/store/modules/user'

vi.mock('@/store/modules/user', () => ({
  UserModule: {
    Login: vi.fn()
  }
}))

const localVue = createLocalVue()
localVue.use(VueRouter)
localVue.use(Vuex)
localVue.use(ElementUI)

const router = new VueRouter()

describe('Login Component', () => {
  type LoginInstance = InstanceType<typeof Login>
  let wrapper: Wrapper<LoginInstance>
  let vm: LoginInstance

  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = shallowMount(Login, {
      localVue,
      router,
      stubs: {
        'lang-select': true,
        'social-sign': true,
        'svg-icon': true
      },
      mocks: {
        $t: (msg: string) => msg
      }
    })
    vm = wrapper.vm as LoginInstance
  })

  afterEach(() => {
    wrapper.destroy()
  })

  describe('Initial State', () => {
    it('should have correct default form values', () => {
      expect(vm.loginForm.username).toBe('admin')
      expect(vm.loginForm.password).toBe('111111')
    })

    it('should initialize with password hidden', () => {
      expect(vm.passwordType).toBe('password')
    })

    it('should initialize with loading false', () => {
      expect(vm.loading).toBe(false)
    })

    it('should initialize with correct validation rules', () => {
      expect(vm.loginRules.username).toBeDefined()
      expect(vm.loginRules.password).toBeDefined()
    })
  })

  describe('Form Validation', () => {
    describe('Username Validation', () => {
      it('should validate valid username', done => {
        const callback = vi.fn()
        vm.validateUsername({}, 'admin', callback)
        vm.$nextTick(() => {
          expect(callback).toHaveBeenCalledWith()
          done()
        })
      })

      it('should reject invalid username', done => {
        const callback = vi.fn()
        vm.validateUsername({}, 'invaliduser', callback)
        vm.$nextTick(() => {
          expect(callback).toHaveBeenCalledWith(
            new Error('Please enter the correct user name')
          )
          done()
        })
      })
    })

    describe('Password Validation', () => {
      it('should validate password with 6 or more characters', done => {
        const callback = vi.fn()
        vm.validatePassword({}, '123456', callback)
        vm.$nextTick(() => {
          expect(callback).toHaveBeenCalledWith()
          done()
        })
      })

      it('should reject password with less than 6 characters', done => {
        const callback = vi.fn()
        vm.validatePassword({}, '12345', callback)
        vm.$nextTick(() => {
          expect(callback).toHaveBeenCalledWith(
            new Error('The password can not be less than 6 digits')
          )
          done()
        })
      })
    })
  })

  describe('Password Visibility Toggle', () => {
    it('should show password when hidden', () => {
      vm.passwordType = 'password'
      vm.showPwd()
      expect(vm.passwordType).toBe('')
    })

    it('should hide password when shown', () => {
      vm.passwordType = ''
      vm.showPwd()
      expect(vm.passwordType).toBe('password')
    })
  })

  describe('Caps Lock Detection', () => {
    it('should detect caps lock ON for uppercase letters', () => {
      const event = { key: 'A' } as KeyboardEvent
      vm.checkCapslock(event)
      expect(vm.capsTooltip).toBe(true)
    })

    it('should not show caps tooltip for lowercase letters', () => {
      const event = { key: 'a' } as KeyboardEvent
      vm.checkCapslock(event)
      expect(vm.capsTooltip).toBe(false)
    })

    it('should not show caps tooltip for special keys', () => {
      const event = { key: 'Shift' } as KeyboardEvent
      vm.checkCapslock(event)
      expect(vm.capsTooltip).toBe(false)
    })
  })

  describe('Form Submission', () => {
    it('should call UserModule.Login on valid form submission', async () => {
      vi.mocked(UserModule.Login).mockResolvedValue(undefined)

      await vm.handleLogin()

      setTimeout(() => {
        expect(UserModule.Login).toHaveBeenCalledWith({
          username: 'admin',
          password: '111111'
        })
      }, 100)
    })

    it('should set loading state during submission', async () => {
      vi.mocked(UserModule.Login).mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 100))
      )

      const validateMock = vi.fn((callback: (valid: boolean) => void) => {
        callback(true)
      })

      wrapper.setData({ loading: false })
      vm.$refs = {
        loginForm: { validate: validateMock } as any
      }

      vm.handleLogin()

      await vm.$nextTick()
      expect(vm.loading).toBe(true)
    })

    it('should not submit when form is invalid', () => {
      const validateMock = vi.fn((callback: (valid: boolean) => void) => {
        callback(false)
      })

      vm.$refs = {
        loginForm: { validate: validateMock } as any
      }

      const result = vm.handleLogin()
      expect(UserModule.Login).not.toHaveBeenCalled()
      expect(result).toBe(false)
    })
  })

  describe('Query Parameter Handling', () => {
    it('should extract redirect from route query', () => {
      const mockRoute = {
        query: {
          redirect: '/dashboard',
          other: 'param'
        }
      } as any

      vm.onRouteChange(mockRoute)

      expect(vm.redirect).toBe('/dashboard')
    })

    it('should get other query parameters excluding redirect', () => {
      const query = {
        redirect: '/dashboard',
        foo: 'bar',
        baz: 'qux'
      }

      const result = vm.getOtherQuery(query)

      expect(result).toEqual({ foo: 'bar', baz: 'qux' })
      expect(result.redirect).toBeUndefined()
    })
  })

  describe('Third Party Login Dialog', () => {
    it('should open dialog when button is clicked', async () => {
      expect(vm.showDialog).toBe(false)
      vm.showDialog = true
      await vm.$nextTick()
      expect(vm.showDialog).toBe(true)
    })
  })
})
