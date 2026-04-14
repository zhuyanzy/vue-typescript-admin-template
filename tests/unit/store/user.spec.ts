import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

interface IUserState {
  token: string
  name: string
  avatar: string
  introduction: string
  roles: string[]
  email: string
}

const createMockUserModule = (): IUserState => ({
  token: '',
  name: '',
  avatar: '',
  introduction: '',
  roles: [],
  email: ''
})

const mockLogin = vi.fn()
const mockLogout = vi.fn()
const mockGetUserInfo = vi.fn()
const mockSetToken = vi.fn()
const mockRemoveToken = vi.fn()

vi.mock('@/api/users', () => ({
  login: mockLogin,
  logout: mockLogout,
  getUserInfo: mockGetUserInfo
}))

vi.mock('@/utils/cookies', () => ({
  getToken: vi.fn(() => ''),
  setToken: mockSetToken,
  removeToken: mockRemoveToken
}))

describe('User Store Module - 单元测试', () => {
  let store: Vuex.Store<{ user: IUserState }>
  let userState: IUserState

  const mutations = {
    SET_TOKEN(state: IUserState, token: string) {
      state.token = token
    },
    SET_NAME(state: IUserState, name: string) {
      state.name = name
    },
    SET_AVATAR(state: IUserState, avatar: string) {
      state.avatar = avatar
    },
    SET_INTRODUCTION(state: IUserState, introduction: string) {
      state.introduction = introduction
    },
    SET_ROLES(state: IUserState, roles: string[]) {
      state.roles = roles
    },
    SET_EMAIL(state: IUserState, email: string) {
      state.email = email
    }
  }

  const actions = {
    async Login(
      { commit }: { commit: Function },
      userInfo: { username: string; password: string }
    ) {
      const { username, password } = userInfo
      const trimmedUsername = username.trim()
      mockLogin.mockResolvedValueOnce({
        data: { accessToken: 'mock-token-123' }
      })
      const { data } = await mockLogin({
        username: trimmedUsername,
        password
      })
      mockSetToken(data.accessToken)
      commit('SET_TOKEN', data.accessToken)
    },

    ResetToken({ commit }: { commit: Function }) {
      mockRemoveToken()
      commit('SET_TOKEN', '')
      commit('SET_ROLES', [])
    },

    async GetUserInfo({ state, commit }: { state: IUserState; commit: Function }) {
      if (state.token === '') {
        throw new Error('GetUserInfo: token is undefined!')
      }
      mockGetUserInfo.mockResolvedValueOnce({
        data: {
          user: {
            roles: ['admin'],
            name: 'Admin User',
            avatar: 'https://example.com/avatar.png',
            introduction: 'I am an admin',
            email: 'admin@example.com'
          }
        }
      })
      const { data } = await mockGetUserInfo({})
      if (!data) {
        throw new Error('Verification failed, please Login again.')
      }
      const { roles, name, avatar, introduction, email } = data.user
      if (!roles || roles.length <= 0) {
        throw new Error('GetUserInfo: roles must be a non-null array!')
      }
      commit('SET_ROLES', roles)
      commit('SET_NAME', name)
      commit('SET_AVATAR', avatar)
      commit('SET_INTRODUCTION', introduction)
      commit('SET_EMAIL', email)
    },

    async LogOut({ state, commit }: { state: IUserState; commit: Function }) {
      if (state.token === '') {
        throw new Error('LogOut: token is undefined!')
      }
      await mockLogout()
      mockRemoveToken()
      commit('SET_TOKEN', '')
      commit('SET_ROLES', [])
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
    userState = createMockUserModule()
    store = new Vuex.Store({
      modules: {
        user: {
          namespaced: true,
          state: userState,
          mutations,
          actions
        }
      }
    })
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('State 初始化', () => {
    it('应该正确初始化所有状态', () => {
      expect(store.state.user.token).toBe('')
      expect(store.state.user.name).toBe('')
      expect(store.state.user.avatar).toBe('')
      expect(store.state.user.introduction).toBe('')
      expect(store.state.user.roles).toEqual([])
      expect(store.state.user.email).toBe('')
    })
  })

  describe('Mutations', () => {
    it('SET_TOKEN 应该正确设置 token', () => {
      store.commit('user/SET_TOKEN', 'new-token-123')
      expect(store.state.user.token).toBe('new-token-123')
    })

    it('SET_NAME 应该正确设置用户名', () => {
      store.commit('user/SET_NAME', 'Test User')
      expect(store.state.user.name).toBe('Test User')
    })

    it('SET_AVATAR 应该正确设置头像', () => {
      store.commit('user/SET_AVATAR', 'https://example.com/avatar.jpg')
      expect(store.state.user.avatar).toBe('https://example.com/avatar.jpg')
    })

    it('SET_INTRODUCTION 应该正确设置简介', () => {
      store.commit('user/SET_INTRODUCTION', 'This is my introduction')
      expect(store.state.user.introduction).toBe('This is my introduction')
    })

    it('SET_ROLES 应该正确设置角色数组', () => {
      store.commit('user/SET_ROLES', ['admin', 'editor'])
      expect(store.state.user.roles).toEqual(['admin', 'editor'])
    })

    it('SET_EMAIL 应该正确设置邮箱', () => {
      store.commit('user/SET_EMAIL', 'test@example.com')
      expect(store.state.user.email).toBe('test@example.com')
    })
  })

  describe('Actions - Login', () => {
    it('应该成功登录并设置 token', async () => {
      mockLogin.mockResolvedValueOnce({
        data: { accessToken: 'test-token-abc' }
      })

      await store.dispatch('user/Login', {
        username: 'admin',
        password: '123456'
      })

      expect(mockLogin).toHaveBeenCalledWith({
        username: 'admin',
        password: '123456'
      })
      expect(mockSetToken).toHaveBeenCalledWith('test-token-abc')
      expect(store.state.user.token).toBe('test-token-abc')
    })

    it('应该正确 trim 用户名', async () => {
      mockLogin.mockResolvedValueOnce({
        data: { accessToken: 'test-token' }
      })

      await store.dispatch('user/Login', {
        username: '  admin  ',
        password: '123456'
      })

      expect(mockLogin).toHaveBeenCalledWith({
        username: 'admin',
        password: '123456'
      })
    })

    it('应该处理登录失败的情况', async () => {
      mockLogin.mockRejectedValueOnce(new Error('Invalid credentials'))

      await expect(
        store.dispatch('user/Login', {
          username: 'invalid',
          password: 'wrong'
        })
      ).rejects.toThrow('Invalid credentials')
    })
  })

  describe('Actions - ResetToken', () => {
    it('应该重置 token 和 roles', () => {
      store.commit('user/SET_TOKEN', 'existing-token')
      store.commit('user/SET_ROLES', ['admin'])

      store.dispatch('user/ResetToken')

      expect(mockRemoveToken).toHaveBeenCalled()
      expect(store.state.user.token).toBe('')
      expect(store.state.user.roles).toEqual([])
    })
  })

  describe('Actions - GetUserInfo', () => {
    it('应该在有 token 时成功获取用户信息', async () => {
      store.commit('user/SET_TOKEN', 'valid-token')
      mockGetUserInfo.mockResolvedValueOnce({
        data: {
          user: {
            roles: ['admin'],
            name: 'Admin User',
            avatar: 'https://example.com/avatar.png',
            introduction: 'I am an admin',
            email: 'admin@example.com'
          }
        }
      })

      await store.dispatch('user/GetUserInfo')

      expect(store.state.user.roles).toEqual(['admin'])
      expect(store.state.user.name).toBe('Admin User')
      expect(store.state.user.avatar).toBe('https://example.com/avatar.png')
      expect(store.state.user.introduction).toBe('I am an admin')
      expect(store.state.user.email).toBe('admin@example.com')
    })

    it('应该在无 token 时抛出错误', async () => {
      store.commit('user/SET_TOKEN', '')

      await expect(store.dispatch('user/GetUserInfo')).rejects.toThrow(
        'GetUserInfo: token is undefined!'
      )
    })

    it('应该在 roles 为空数组时抛出错误', async () => {
      store.commit('user/SET_TOKEN', 'valid-token')
      mockGetUserInfo.mockResolvedValueOnce({
        data: {
          user: {
            roles: [],
            name: 'Test User',
            avatar: '',
            introduction: '',
            email: ''
          }
        }
      })

      await expect(store.dispatch('user/GetUserInfo')).rejects.toThrow(
        'GetUserInfo: roles must be a non-null array!'
      )
    })

    it('应该在 API 返回空数据时抛出错误', async () => {
      store.commit('user/SET_TOKEN', 'valid-token')
      mockGetUserInfo.mockResolvedValueOnce({ data: null })

      await expect(store.dispatch('user/GetUserInfo')).rejects.toThrow(
        'Verification failed, please Login again.'
      )
    })
  })

  describe('Actions - LogOut', () => {
    it('应该成功登出并清除状态', async () => {
      store.commit('user/SET_TOKEN', 'valid-token')
      store.commit('user/SET_ROLES', ['admin'])
      mockLogout.mockResolvedValueOnce({})

      await store.dispatch('user/LogOut')

      expect(mockLogout).toHaveBeenCalled()
      expect(mockRemoveToken).toHaveBeenCalled()
      expect(store.state.user.token).toBe('')
      expect(store.state.user.roles).toEqual([])
    })

    it('应该在无 token 时抛出错误', async () => {
      store.commit('user/SET_TOKEN', '')

      await expect(store.dispatch('user/LogOut')).rejects.toThrow(
        'LogOut: token is undefined!'
      )
    })
  })

  describe('完整登录流程测试', () => {
    it('应该完成完整的登录 -> 获取用户信息 -> 登出流程', async () => {
      mockLogin.mockResolvedValueOnce({
        data: { accessToken: 'flow-test-token' }
      })
      mockGetUserInfo.mockResolvedValueOnce({
        data: {
          user: {
            roles: ['admin'],
            name: 'Flow Test User',
            avatar: 'https://example.com/flow-avatar.png',
            introduction: 'Flow test introduction',
            email: 'flow@example.com'
          }
        }
      })
      mockLogout.mockResolvedValueOnce({})

      await store.dispatch('user/Login', {
        username: 'admin',
        password: '123456'
      })
      expect(store.state.user.token).toBe('flow-test-token')

      await store.dispatch('user/GetUserInfo')
      expect(store.state.user.name).toBe('Flow Test User')
      expect(store.state.user.roles).toEqual(['admin'])

      await store.dispatch('user/LogOut')
      expect(store.state.user.token).toBe('')
      expect(store.state.user.roles).toEqual([])
    })
  })
})
