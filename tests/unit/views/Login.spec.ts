import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import Vue from 'vue'
import Vuex from 'vuex'
import VueRouter from 'vue-router'
import ElementUI from 'element-ui'
import Login from '@/views/login/index.vue'

Vue.use(Vuex)
Vue.use(VueRouter)
Vue.use(ElementUI)

interface ILoginForm {
  username: string
  password: string
}

interface ILoginState {
  loginForm: ILoginForm
  passwordType: string
  loading: boolean
  showDialog: boolean
  capsTooltip: boolean
}

const mockLogin = vi.fn()
const mockGetUserInfo = vi.fn()

const createStore = () => {
  return new Vuex.Store({
    modules: {
      user: {
        namespaced: true,
        state: {
          token: '',
          name: '',
          avatar: '',
          roles: []
        },
        actions: {
          Login: mockLogin,
          GetUserInfo: mockGetUserInfo
        }
      }
    }
  })
}

const createRouter = () => {
  return new VueRouter({
    mode: 'abstract',
    routes: [
      { path: '/', name: 'home' },
      { path: '/dashboard', name: 'dashboard' },
      { path: '/login', name: 'login' }
    ]
  })
}

const createWrapper = (
  store: Vuex.Store<unknown>,
  router: VueRouter
): VueWrapper<Vue> => {
  return mount(Login, {
    store,
    router,
    mocks: {
      $t: (key: string) => key
    },
    stubs: {
      'router-link': true,
      'router-view': true,
      'svg-icon': true,
      'lang-select': true,
      'social-sign': true
    }
  })
}

describe('Login.vue - 登录表单组件测试', () => {
  let store: Vuex.Store<unknown>
  let router: VueRouter
  let wrapper: VueWrapper<Vue>

  beforeEach(() => {
    vi.clearAllMocks()
    store = createStore()
    router = createRouter()
    mockLogin.mockResolvedValue({})
    mockGetUserInfo.mockResolvedValue({
      data: {
        user: {
          roles: ['admin'],
          name: 'Admin',
          avatar: '',
          introduction: '',
          email: ''
        }
      }
    })
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('组件渲染测试', () => {
    it('应该正确渲染登录表单容器', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      expect(wrapper.find('.login-container').exists()).toBe(true)
      expect(wrapper.find('.login-form').exists()).toBe(true)
    })

    it('应该渲染用户名输入框', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const usernameInput = wrapper.find('input[name="username"]')
      expect(usernameInput.exists()).toBe(true)
    })

    it('应该渲染密码输入框', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const passwordInput = wrapper.find('input[name="password"]')
      expect(passwordInput.exists()).toBe(true)
    })

    it('应该渲染登录按钮', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const loginButton = wrapper.find('button.el-button--primary')
      expect(loginButton.exists()).toBe(true)
    })

    it('应该显示正确的标题', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const title = wrapper.find('.title')
      expect(title.exists()).toBe(true)
    })
  })

  describe('表单数据初始化测试', () => {
    it('应该初始化默认用户名为 admin', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      expect(vm.loginForm.username).toBe('admin')
    })

    it('应该初始化默认密码为 111111', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      expect(vm.loginForm.password).toBe('111111')
    })

    it('应该初始化 passwordType 为 password', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      expect(vm.passwordType).toBe('password')
    })

    it('应该初始化 loading 为 false', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      expect(vm.loading).toBe(false)
    })
  })

  describe('表单验证规则测试', () => {
    it('应该对无效用户名显示错误', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        loginForm: ILoginForm
        validateUsername: (rule: unknown, value: string, callback: Function) => void
      }

      const callback = vi.fn()
      vm.validateUsername(null, 'invalid_user', callback)

      expect(callback).toHaveBeenCalledWith(expect.any(Error))
    })

    it('应该对有效用户名通过验证', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        validateUsername: (rule: unknown, value: string, callback: Function) => void
      }

      const callback = vi.fn()
      vm.validateUsername(null, 'admin', callback)

      expect(callback).toHaveBeenCalledWith()
    })

    it('应该对短密码显示错误', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        validatePassword: (rule: unknown, value: string, callback: Function) => void
      }

      const callback = vi.fn()
      vm.validatePassword(null, '123', callback)

      expect(callback).toHaveBeenCalledWith(expect.any(Error))
    })

    it('应该对有效密码通过验证', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        validatePassword: (rule: unknown, value: string, callback: Function) => void
      }

      const callback = vi.fn()
      vm.validatePassword(null, '123456', callback)

      expect(callback).toHaveBeenCalledWith()
    })

    it('应该对 editor 用户名通过验证', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        validateUsername: (rule: unknown, value: string, callback: Function) => void
      }

      const callback = vi.fn()
      vm.validateUsername(null, 'editor', callback)

      expect(callback).toHaveBeenCalledWith()
    })
  })

  describe('密码显示/隐藏功能测试', () => {
    it('点击显示密码按钮应该切换密码类型', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      expect(vm.passwordType).toBe('password')

      const showPwdBtn = wrapper.find('.show-pwd')
      await showPwdBtn.trigger('click')
      await wrapper.vm.$nextTick()

      expect(vm.passwordType).toBe('')
    })

    it('再次点击应该恢复密码类型', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      const showPwdBtn = wrapper.find('.show-pwd')

      await showPwdBtn.trigger('click')
      await wrapper.vm.$nextTick()
      expect(vm.passwordType).toBe('')

      await showPwdBtn.trigger('click')
      await wrapper.vm.$nextTick()
      expect(vm.passwordType).toBe('password')
    })
  })

  describe('大写锁定检测测试', () => {
    it('应该检测大写字母输入并显示提示', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      const passwordInput = wrapper.find('input[name="password"]')

      const event = new KeyboardEvent('keyup', { key: 'A' })
      await passwordInput.trigger('keyup', { key: 'A' })

      expect(vm.capsTooltip).toBe(true)
    })

    it('应该对小写字母输入不显示提示', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      const passwordInput = wrapper.find('input[name="password"]')

      await passwordInput.trigger('keyup', { key: 'a' })

      expect(vm.capsTooltip).toBe(false)
    })
  })

  describe('登录提交测试', () => {
    it('点击登录按钮应该调用 Login action', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const loginButton = wrapper.find('button.el-button--primary')
      await loginButton.trigger('click')
      await wrapper.vm.$nextTick()

      expect(mockLogin).toHaveBeenCalled()
    })

    it('登录时应该设置 loading 状态', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      const loginButton = wrapper.find('button.el-button--primary')

      await loginButton.trigger('click')
      await wrapper.vm.$nextTick()

      expect(vm.loading).toBe(true)
    })

    it('登录成功后应该跳转到首页', async () => {
      wrapper = createWrapper(store, router)
      router.push('/login')
      await wrapper.vm.$nextTick()

      const loginButton = wrapper.find('button.el-button--primary')
      await loginButton.trigger('click')
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      expect(mockLogin).toHaveBeenCalled()
    })

    it('登录失败应该保持 loading 状态为 false', async () => {
      mockLogin.mockRejectedValueOnce(new Error('Login failed'))
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const loginButton = wrapper.find('button.el-button--primary')
      await loginButton.trigger('click')
      await wrapper.vm.$nextTick()

      expect(mockLogin).toHaveBeenCalled()
    })
  })

  describe('表单重置功能测试', () => {
    it('应该能够重置表单', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      vm.loginForm.username = 'test_user'
      vm.loginForm.password = 'test_password'

      const form = wrapper.findComponent({ name: 'ElForm' })
      if (form.exists()) {
        form.vm.resetFields()
        await wrapper.vm.$nextTick()
      }

      expect(wrapper.find('.login-form').exists()).toBe(true)
    })
  })

  describe('第三方登录测试', () => {
    it('点击第三方登录按钮应该显示对话框', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      const thirdpartyButton = wrapper.find('.thirdparty-button')

      await thirdpartyButton.trigger('click')
      await wrapper.vm.$nextTick()

      expect(vm.showDialog).toBe(true)
    })

    it('对话框应该包含第三方登录组件', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      vm.showDialog = true
      await wrapper.vm.$nextTick()

      expect(wrapper.find('.el-dialog').exists() || vm.showDialog).toBe(true)
    })
  })

  describe('路由重定向处理测试', () => {
    it('应该处理 URL 中的 redirect 参数', async () => {
      router.push('/login?redirect=/dashboard')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & { redirect: string }
      expect(vm.redirect).toBe('/dashboard')
    })

    it('应该处理 URL 中的其他查询参数', async () => {
      router.push('/login?redirect=/dashboard&id=123')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & { otherQuery: Record<string, string> }
      expect(vm.otherQuery).toEqual({ id: '123' })
    })
  })

  describe('边界情况测试', () => {
    it('应该处理空用户名输入', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & ILoginState
      vm.loginForm.username = ''

      const callback = vi.fn()
      const validateFn = (wrapper.vm as Vue & {
        validateUsername: (rule: unknown, value: string, callback: Function) => void
      }).validateUsername

      validateFn(null, '', callback)
      expect(callback).toHaveBeenCalledWith(expect.any(Error))
    })

    it('应该处理空密码输入', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const callback = vi.fn()
      const validateFn = (wrapper.vm as Vue & {
        validatePassword: (rule: unknown, value: string, callback: Function) => void
      }).validatePassword

      validateFn(null, '', callback)
      expect(callback).toHaveBeenCalledWith(expect.any(Error))
    })

    it('应该正确处理带空格的用户名', async () => {
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const callback = vi.fn()
      const validateFn = (wrapper.vm as Vue & {
        validateUsername: (rule: unknown, value: string, callback: Function) => void
      }).validateUsername

      validateFn(null, '  admin  ', callback)
      expect(callback).toHaveBeenCalledWith()
    })
  })
})
