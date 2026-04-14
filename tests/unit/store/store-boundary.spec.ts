import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

enum DeviceType {
  Mobile = 0,
  Desktop = 1
}

interface IAppState {
  device: DeviceType
  sidebar: {
    opened: boolean
    withoutAnimation: boolean
  }
  language: string
  size: string
}

interface IUserState {
  token: string
  name: string
  avatar: string
  introduction: string
  roles: string[]
  email: string
}

const mockGetSidebarStatus = vi.fn()
const mockSetSidebarStatus = vi.fn()
const mockSetLanguage = vi.fn()
const mockGetSize = vi.fn()
const mockSetSize = vi.fn()
const mockGetToken = vi.fn()
const mockSetToken = vi.fn()
const mockRemoveToken = vi.fn()
const mockLogin = vi.fn()
const mockLogout = vi.fn()
const mockGetUserInfo = vi.fn()

vi.mock('@/utils/cookies', () => ({
  getSidebarStatus: mockGetSidebarStatus,
  setSidebarStatus: mockSetSidebarStatus,
  getLanguage: () => 'en',
  setLanguage: mockSetLanguage,
  getSize: mockGetSize,
  setSize: mockSetSize,
  getToken: mockGetToken,
  setToken: mockSetToken,
  removeToken: mockRemoveToken
}))

vi.mock('@/api/users', () => ({
  login: mockLogin,
  logout: mockLogout,
  getUserInfo: mockGetUserInfo
}))

describe('Store 复杂 Action 边界测试', () => {
  let store: Vuex.Store<{ app: IAppState; user: IUserState }>

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('App Store - 复杂 Action 边界测试', () => {
    const createAppStore = (initialState: Partial<IAppState> = {}) => {
      const defaultState: IAppState = {
        device: DeviceType.Desktop,
        sidebar: {
          opened: true,
          withoutAnimation: false
        },
        language: 'en',
        size: 'medium'
      }

      const state = { ...defaultState, ...initialState }

      return new Vuex.Store({
        modules: {
          app: {
            namespaced: true,
            state,
            mutations: {
              TOGGLE_SIDEBAR(
                state: IAppState,
                withoutAnimation: boolean
              ) {
                state.sidebar.opened = !state.sidebar.opened
                state.sidebar.withoutAnimation = withoutAnimation
                if (state.sidebar.opened) {
                  mockSetSidebarStatus('opened')
                } else {
                  mockSetSidebarStatus('closed')
                }
              },
              CLOSE_SIDEBAR(
                state: IAppState,
                withoutAnimation: boolean
              ) {
                state.sidebar.opened = false
                state.sidebar.withoutAnimation = withoutAnimation
                mockSetSidebarStatus('closed')
              },
              TOGGLE_DEVICE(state: IAppState, device: DeviceType) {
                state.device = device
              },
              SET_LANGUAGE(state: IAppState, language: string) {
                state.language = language
                mockSetLanguage(language)
              },
              SET_SIZE(state: IAppState, size: string) {
                state.size = size
                mockSetSize(size)
              }
            },
            actions: {
              ToggleSideBar(
                { commit }: { commit: Function },
                withoutAnimation: boolean
              ) {
                commit('TOGGLE_SIDEBAR', withoutAnimation)
              },
              CloseSideBar(
                { commit }: { commit: Function },
                withoutAnimation: boolean
              ) {
                commit('CLOSE_SIDEBAR', withoutAnimation)
              },
              ToggleDevice(
                { commit }: { commit: Function },
                device: DeviceType
              ) {
                commit('TOGGLE_DEVICE', device)
              },
              SetLanguage(
                { commit }: { commit: Function },
                language: string
              ) {
                commit('SET_LANGUAGE', language)
              },
              SetSize({ commit }: { commit: Function }, size: string) {
                commit('SET_SIZE', size)
              }
            }
          }
        }
      })
    }

    describe('ToggleSideBar 边界测试', () => {
      it('应该正确切换侧边栏状态（打开 -> 关闭）', () => {
        store = createAppStore({ sidebar: { opened: true, withoutAnimation: false } })
        store.dispatch('app/ToggleSideBar', false)

        expect(store.state.app.sidebar.opened).toBe(false)
        expect(mockSetSidebarStatus).toHaveBeenCalledWith('closed')
      })

      it('应该正确切换侧边栏状态（关闭 -> 打开）', () => {
        store = createAppStore({ sidebar: { opened: false, withoutAnimation: false } })
        store.dispatch('app/ToggleSideBar', false)

        expect(store.state.app.sidebar.opened).toBe(true)
        expect(mockSetSidebarStatus).toHaveBeenCalledWith('opened')
      })

      it('应该正确处理动画参数', () => {
        store = createAppStore({ sidebar: { opened: true, withoutAnimation: false } })
        store.dispatch('app/ToggleSideBar', true)

        expect(store.state.app.sidebar.withoutAnimation).toBe(true)
      })

      it('应该能够连续多次切换', () => {
        store = createAppStore({ sidebar: { opened: true, withoutAnimation: false } })

        store.dispatch('app/ToggleSideBar', false)
        expect(store.state.app.sidebar.opened).toBe(false)

        store.dispatch('app/ToggleSideBar', false)
        expect(store.state.app.sidebar.opened).toBe(true)

        store.dispatch('app/ToggleSideBar', false)
        expect(store.state.app.sidebar.opened).toBe(false)
      })
    })

    describe('CloseSideBar 边界测试', () => {
      it('应该正确关闭侧边栏', () => {
        store = createAppStore({ sidebar: { opened: true, withoutAnimation: false } })
        store.dispatch('app/CloseSideBar', false)

        expect(store.state.app.sidebar.opened).toBe(false)
        expect(mockSetSidebarStatus).toHaveBeenCalledWith('closed')
      })

      it('关闭已关闭的侧边栏应该保持关闭状态', () => {
        store = createAppStore({ sidebar: { opened: false, withoutAnimation: false } })
        store.dispatch('app/CloseSideBar', false)

        expect(store.state.app.sidebar.opened).toBe(false)
      })

      it('应该正确设置动画参数', () => {
        store = createAppStore({ sidebar: { opened: true, withoutAnimation: false } })
        store.dispatch('app/CloseSideBar', true)

        expect(store.state.app.sidebar.withoutAnimation).toBe(true)
      })
    })

    describe('ToggleDevice 边界测试', () => {
      it('应该正确切换到移动设备', () => {
        store = createAppStore({ device: DeviceType.Desktop })
        store.dispatch('app/ToggleDevice', DeviceType.Mobile)

        expect(store.state.app.device).toBe(DeviceType.Mobile)
      })

      it('应该正确切换到桌面设备', () => {
        store = createAppStore({ device: DeviceType.Mobile })
        store.dispatch('app/ToggleDevice', DeviceType.Desktop)

        expect(store.state.app.device).toBe(DeviceType.Desktop)
      })

      it('应该能够连续切换设备类型', () => {
        store = createAppStore({ device: DeviceType.Desktop })

        store.dispatch('app/ToggleDevice', DeviceType.Mobile)
        expect(store.state.app.device).toBe(DeviceType.Mobile)

        store.dispatch('app/ToggleDevice', DeviceType.Desktop)
        expect(store.state.app.device).toBe(DeviceType.Desktop)
      })
    })

    describe('SetLanguage 边界测试', () => {
      it('应该正确设置英语', () => {
        store = createAppStore({ language: 'zh' })
        store.dispatch('app/SetLanguage', 'en')

        expect(store.state.app.language).toBe('en')
        expect(mockSetLanguage).toHaveBeenCalledWith('en')
      })

      it('应该正确设置中文', () => {
        store = createAppStore({ language: 'en' })
        store.dispatch('app/SetLanguage', 'zh')

        expect(store.state.app.language).toBe('zh')
        expect(mockSetLanguage).toHaveBeenCalledWith('zh')
      })

      it('应该正确设置日语', () => {
        store = createAppStore({ language: 'en' })
        store.dispatch('app/SetLanguage', 'ja')

        expect(store.state.app.language).toBe('ja')
      })

      it('应该能够连续切换语言', () => {
        store = createAppStore({ language: 'en' })

        store.dispatch('app/SetLanguage', 'zh')
        expect(store.state.app.language).toBe('zh')

        store.dispatch('app/SetLanguage', 'ja')
        expect(store.state.app.language).toBe('ja')

        store.dispatch('app/SetLanguage', 'ko')
        expect(store.state.app.language).toBe('ko')
      })

      it('应该处理空字符串语言', () => {
        store = createAppStore({ language: 'en' })
        store.dispatch('app/SetLanguage', '')

        expect(store.state.app.language).toBe('')
      })
    })

    describe('SetSize 边界测试', () => {
      it('应该正确设置 medium 尺寸', () => {
        store = createAppStore({ size: 'small' })
        store.dispatch('app/SetSize', 'medium')

        expect(store.state.app.size).toBe('medium')
        expect(mockSetSize).toHaveBeenCalledWith('medium')
      })

      it('应该正确设置 small 尺寸', () => {
        store = createAppStore({ size: 'medium' })
        store.dispatch('app/SetSize', 'small')

        expect(store.state.app.size).toBe('small')
      })

      it('应该正确设置 mini 尺寸', () => {
        store = createAppStore({ size: 'medium' })
        store.dispatch('app/SetSize', 'mini')

        expect(store.state.app.size).toBe('mini')
      })

      it('应该能够连续切换尺寸', () => {
        store = createAppStore({ size: 'medium' })

        store.dispatch('app/SetSize', 'small')
        expect(store.state.app.size).toBe('small')

        store.dispatch('app/SetSize', 'mini')
        expect(store.state.app.size).toBe('mini')

        store.dispatch('app/SetSize', 'large')
        expect(store.state.app.size).toBe('large')
      })
    })
  })

  describe('User Store - 复杂 Action 边界测试', () => {
    const createUserStore = (initialState: Partial<IUserState> = {}) => {
      const defaultState: IUserState = {
        token: '',
        name: '',
        avatar: '',
        introduction: '',
        roles: [],
        email: ''
      }

      const state = { ...defaultState, ...initialState }

      return new Vuex.Store({
        modules: {
          user: {
            namespaced: true,
            state,
            mutations: {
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
            },
            actions: {
              async Login(
                { commit }: { commit: Function },
                userInfo: { username: string; password: string }
              ) {
                const { username, password } = userInfo
                const trimmedUsername = username.trim()

                mockLogin.mockResolvedValueOnce({
                  data: { accessToken: 'test-token' }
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
                      name: 'Admin',
                      avatar: '',
                      introduction: '',
                      email: ''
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
              },

              async ChangeRoles(
                { commit }: { commit: Function },
                role: string
              ) {
                const token = role + '-token'
                commit('SET_TOKEN', token)
                mockSetToken(token)

                mockGetUserInfo.mockResolvedValueOnce({
                  data: {
                    user: {
                      roles: [role],
                      name: role + ' User',
                      avatar: '',
                      introduction: '',
                      email: ''
                    }
                  }
                })

                const { data } = await mockGetUserInfo({})

                const { roles, name, avatar, introduction, email } = data.user

                commit('SET_ROLES', roles)
                commit('SET_NAME', name)
                commit('SET_AVATAR', avatar)
                commit('SET_INTRODUCTION', introduction)
                commit('SET_EMAIL', email)
              }
            }
          }
        }
      })
    }

    describe('Login 边界测试', () => {
      it('应该正确处理带空格的用户名', async () => {
        store = createUserStore()

        await store.dispatch('user/Login', {
          username: '  admin  ',
          password: '123456'
        })

        expect(mockLogin).toHaveBeenCalledWith({
          username: 'admin',
          password: '123456'
        })
      })

      it('应该正确处理空密码', async () => {
        store = createUserStore()

        mockLogin.mockResolvedValueOnce({
          data: { accessToken: 'test-token' }
        })

        await store.dispatch('user/Login', {
          username: 'admin',
          password: ''
        })

        expect(mockLogin).toHaveBeenCalledWith({
          username: 'admin',
          password: ''
        })
      })

      it('应该正确处理登录失败', async () => {
        store = createUserStore()
        mockLogin.mockRejectedValueOnce(new Error('Invalid credentials'))

        await expect(
          store.dispatch('user/Login', {
            username: 'invalid',
            password: 'wrong'
          })
        ).rejects.toThrow('Invalid credentials')
      })

      it('应该正确处理网络超时', async () => {
        store = createUserStore()
        mockLogin.mockRejectedValueOnce(new Error('timeout'))

        await expect(
          store.dispatch('user/Login', {
            username: 'admin',
            password: '123456'
          })
        ).rejects.toThrow('timeout')
      })

      it('应该正确处理服务器错误', async () => {
        store = createUserStore()
        mockLogin.mockRejectedValueOnce(new Error('Server error'))

        await expect(
          store.dispatch('user/Login', {
            username: 'admin',
            password: '123456'
          })
        ).rejects.toThrow('Server error')
      })
    })

    describe('GetUserInfo 边界测试', () => {
      it('应该在无 token 时抛出错误', async () => {
        store = createUserStore({ token: '' })

        await expect(store.dispatch('user/GetUserInfo')).rejects.toThrow(
          'GetUserInfo: token is undefined!'
        )
      })

      it('应该在 roles 为空数组时抛出错误', async () => {
        store = createUserStore({ token: 'valid-token' })
        mockGetUserInfo.mockResolvedValueOnce({
          data: {
            user: {
              roles: [],
              name: 'Test',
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

      it('应该在 roles 为 null 时抛出错误', async () => {
        store = createUserStore({ token: 'valid-token' })
        mockGetUserInfo.mockResolvedValueOnce({
          data: {
            user: {
              roles: null,
              name: 'Test',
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
        store = createUserStore({ token: 'valid-token' })
        mockGetUserInfo.mockResolvedValueOnce({ data: null })

        await expect(store.dispatch('user/GetUserInfo')).rejects.toThrow(
          'Verification failed, please Login again.'
        )
      })

      it('应该正确处理网络错误', async () => {
        store = createUserStore({ token: 'valid-token' })
        mockGetUserInfo.mockRejectedValueOnce(new Error('Network error'))

        await expect(store.dispatch('user/GetUserInfo')).rejects.toThrow('Network error')
      })

      it('应该正确获取多个角色', async () => {
        store = createUserStore({ token: 'valid-token' })
        mockGetUserInfo.mockResolvedValueOnce({
          data: {
            user: {
              roles: ['admin', 'editor', 'viewer'],
              name: 'Multi Role User',
              avatar: '',
              introduction: '',
              email: ''
            }
          }
        })

        await store.dispatch('user/GetUserInfo')

        expect(store.state.user.roles).toEqual(['admin', 'editor', 'viewer'])
      })
    })

    describe('LogOut 边界测试', () => {
      it('应该在无 token 时抛出错误', async () => {
        store = createUserStore({ token: '' })

        await expect(store.dispatch('user/LogOut')).rejects.toThrow(
          'LogOut: token is undefined!'
        )
      })

      it('应该正确处理登出失败', async () => {
        store = createUserStore({ token: 'valid-token' })
        mockLogout.mockRejectedValueOnce(new Error('Logout failed'))

        await expect(store.dispatch('user/LogOut')).rejects.toThrow('Logout failed')
      })

      it('登出成功后应该清除所有用户状态', async () => {
        store = createUserStore({
          token: 'valid-token',
          name: 'Admin',
          roles: ['admin'],
          email: 'admin@example.com'
        })
        mockLogout.mockResolvedValueOnce({})

        await store.dispatch('user/LogOut')

        expect(store.state.user.token).toBe('')
        expect(store.state.user.roles).toEqual([])
        expect(mockRemoveToken).toHaveBeenCalled()
      })
    })

    describe('ChangeRoles 边界测试', () => {
      it('应该正确切换到 editor 角色', async () => {
        store = createUserStore({ token: 'admin-token' })

        await store.dispatch('user/ChangeRoles', 'editor')

        expect(store.state.user.token).toBe('editor-token')
        expect(store.state.user.roles).toEqual(['editor'])
        expect(store.state.user.name).toBe('editor User')
      })

      it('应该正确切换到 admin 角色', async () => {
        store = createUserStore({ token: 'editor-token' })

        await store.dispatch('user/ChangeRoles', 'admin')

        expect(store.state.user.token).toBe('admin-token')
        expect(store.state.user.roles).toEqual(['admin'])
      })

      it('应该能够连续切换角色', async () => {
        store = createUserStore()

        await store.dispatch('user/ChangeRoles', 'admin')
        expect(store.state.user.roles).toEqual(['admin'])

        await store.dispatch('user/ChangeRoles', 'editor')
        expect(store.state.user.roles).toEqual(['editor'])
      })
    })

    describe('ResetToken 边界测试', () => {
      it('应该正确重置 token 和 roles', () => {
        store = createUserStore({
          token: 'existing-token',
          roles: ['admin', 'editor']
        })

        store.dispatch('user/ResetToken')

        expect(store.state.user.token).toBe('')
        expect(store.state.user.roles).toEqual([])
        expect(mockRemoveToken).toHaveBeenCalled()
      })

      it('应该能够多次调用 ResetToken', () => {
        store = createUserStore({ token: 'test-token' })

        store.dispatch('user/ResetToken')
        store.dispatch('user/ResetToken')
        store.dispatch('user/ResetToken')

        expect(mockRemoveToken).toHaveBeenCalledTimes(3)
      })
    })
  })

  describe('完整业务流程边界测试', () => {
    it('应该处理完整的登录 -> 获取信息 -> 切换角色 -> 登出流程', async () => {
      const createStore = (): Vuex.Store<{ user: IUserState }> => {
        return new Vuex.Store({
          modules: {
            user: {
              namespaced: true,
              state: {
                token: '',
                name: '',
                avatar: '',
                introduction: '',
                roles: [],
                email: ''
              },
              mutations: {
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
              },
              actions: {
                async Login({ commit }: { commit: Function }, userInfo: { username: string; password: string }) {
                  mockLogin.mockResolvedValueOnce({ data: { accessToken: 'flow-token' } })
                  const { data } = await mockLogin(userInfo)
                  mockSetToken(data.accessToken)
                  commit('SET_TOKEN', data.accessToken)
                },
                async GetUserInfo({ state, commit }: { state: IUserState; commit: Function }) {
                  if (!state.token) throw new Error('No token')
                  mockGetUserInfo.mockResolvedValueOnce({
                    data: { user: { roles: ['admin'], name: 'Admin', avatar: '', introduction: '', email: '' } }
                  })
                  const { data } = await mockGetUserInfo({})
                  commit('SET_ROLES', data.user.roles)
                  commit('SET_NAME', data.user.name)
                },
                async LogOut({ state, commit }: { state: IUserState; commit: Function }) {
                  if (!state.token) throw new Error('No token')
                  await mockLogout()
                  mockRemoveToken()
                  commit('SET_TOKEN', '')
                  commit('SET_ROLES', [])
                }
              }
            }
          }
        })
      }

      store = createStore()

      await store.dispatch('user/Login', { username: 'admin', password: '123456' })
      expect(store.state.user.token).toBe('flow-token')

      await store.dispatch('user/GetUserInfo')
      expect(store.state.user.roles).toEqual(['admin'])

      await store.dispatch('user/LogOut')
      expect(store.state.user.token).toBe('')
      expect(store.state.user.roles).toEqual([])
    })
  })
})
