import { createLocalVue } from '@vue/test-utils'
import Vuex from 'vuex'
import { UserModule, IUserState } from '@/store/modules/user'
import * as userApi from '@/api/users'
import * as cookies from '@/utils/cookies'
import router from '@/router'

vi.mock('@/api/users')
vi.mock('@/utils/cookies')
vi.mock('@/router', () => ({
  default: {
    addRoute: vi.fn(),
    push: vi.fn()
  },
  resetRouter: vi.fn()
}))

const localVue = createLocalVue()
localVue.use(Vuex)

describe('Store: User Module', () => {
  let store: any

  beforeEach(() => {
    store = new Vuex.Store({})
    vi.clearAllMocks()
  })

  describe('State', () => {
    it('should have default state with empty token', () => {
      vi.mocked(cookies.getToken).mockReturnValue('')
      expect(UserModule.token).toBe('')
      expect(UserModule.name).toBe('')
      expect(UserModule.roles).toEqual([])
    })

    it('should initialize token from cookies', () => {
      vi.mocked(cookies.getToken).mockReturnValue('mock-token')
      expect(UserModule.token).toBe('mock-token')
    })
  })

  describe('Mutations', () => {
    it('SET_TOKEN should update token state', () => {
      const testToken = 'test-token-123'
      UserModule.SET_TOKEN(testToken)
      expect(UserModule.token).toBe(testToken)
    })

    it('SET_NAME should update name state', () => {
      const testName = 'Test User'
      UserModule.SET_NAME(testName)
      expect(UserModule.name).toBe(testName)
    })

    it('SET_ROLES should update roles array', () => {
      const testRoles = ['admin', 'editor']
      UserModule.SET_ROLES(testRoles)
      expect(UserModule.roles).toEqual(testRoles)
    })

    it('SET_EMAIL should update email state', () => {
      const testEmail = 'test@example.com'
      UserModule.SET_EMAIL(testEmail)
      expect(UserModule.email).toBe(testEmail)
    })

    it('SET_AVATAR should update avatar state', () => {
      const testAvatar = '/path/to/avatar.png'
      UserModule.SET_AVATAR(testAvatar)
      expect(UserModule.avatar).toBe(testAvatar)
    })

    it('SET_INTRODUCTION should update introduction state', () => {
      const testIntro = 'Hello, I am a test user'
      UserModule.SET_INTRODUCTION(testIntro)
      expect(UserModule.introduction).toBe(testIntro)
    })
  })

  describe('Actions', () => {
    describe('Login', () => {
      it('should successfully login with valid credentials', async () => {
        const mockResponse = {
          data: {
            accessToken: 'valid-access-token'
          }
        }
        vi.mocked(userApi.login).mockResolvedValue(mockResponse)

        const credentials = { username: 'admin', password: '123456' }
        await UserModule.Login(credentials)

        expect(userApi.login).toHaveBeenCalledWith({
          username: 'admin',
          password: '123456'
        })
        expect(cookies.setToken).toHaveBeenCalledWith('valid-access-token')
        expect(UserModule.token).toBe('valid-access-token')
      })

      it('should trim username before login', async () => {
        const mockResponse = {
          data: {
            accessToken: 'trimmed-token'
          }
        }
        vi.mocked(userApi.login).mockResolvedValue(mockResponse)

        const credentials = { username: '  admin  ', password: '123456' }
        await UserModule.Login(credentials)

        expect(userApi.login).toHaveBeenCalledWith({
          username: 'admin',
          password: '123456'
        })
      })

      it('should throw error when API fails', async () => {
        const mockError = new Error('Network Error')
        vi.mocked(userApi.login).mockRejectedValue(mockError)

        const credentials = { username: 'admin', password: '123456' }
        await expect(UserModule.Login(credentials)).rejects.toThrow('Network Error')
      })
    })

    describe('GetUserInfo', () => {
      it('should successfully get user info with valid token', async () => {
        UserModule.SET_TOKEN('valid-token')
        const mockResponse = {
          data: {
            user: {
              roles: ['admin'],
              name: 'Admin User',
              avatar: '/admin.png',
              introduction: 'I am admin',
              email: 'admin@example.com'
            }
          }
        }
        vi.mocked(userApi.getUserInfo).mockResolvedValue(mockResponse)

        await UserModule.GetUserInfo()

        expect(UserModule.roles).toEqual(['admin'])
        expect(UserModule.name).toBe('Admin User')
        expect(UserModule.email).toBe('admin@example.com')
      })

      it('should throw error when token is empty', async () => {
        UserModule.SET_TOKEN('')
        await expect(UserModule.GetUserInfo()).rejects.toThrow('GetUserInfo: token is undefined!')
      })

      it('should throw error when roles array is empty', async () => {
        UserModule.SET_TOKEN('valid-token')
        const mockResponse = {
          data: {
            user: {
              roles: [],
              name: 'User',
              avatar: '',
              introduction: '',
              email: ''
            }
          }
        }
        vi.mocked(userApi.getUserInfo).mockResolvedValue(mockResponse)

        await expect(UserModule.GetUserInfo()).rejects.toThrow('GetUserInfo: roles must be a non-null array!')
      })

      it('should throw error when API returns no data', async () => {
        UserModule.SET_TOKEN('valid-token')
        vi.mocked(userApi.getUserInfo).mockResolvedValue({ data: null } as any)

        await expect(UserModule.GetUserInfo()).rejects.toThrow('Verification failed, please Login again.')
      })
    })

    describe('ResetToken', () => {
      it('should clear token and roles', () => {
        UserModule.SET_TOKEN('some-token')
        UserModule.SET_ROLES(['admin'])

        UserModule.ResetToken()

        expect(cookies.removeToken).toHaveBeenCalled()
        expect(UserModule.token).toBe('')
        expect(UserModule.roles).toEqual([])
      })
    })

    describe('LogOut', () => {
      it('should successfully logout with valid token', async () => {
        UserModule.SET_TOKEN('valid-token')
        UserModule.SET_ROLES(['admin'])
        vi.mocked(userApi.logout).mockResolvedValue({} as any)

        await UserModule.LogOut()

        expect(userApi.logout).toHaveBeenCalled()
        expect(cookies.removeToken).toHaveBeenCalled()
        expect(UserModule.token).toBe('')
        expect(UserModule.roles).toEqual([])
      })

      it('should throw error when token is empty', async () => {
        UserModule.SET_TOKEN('')
        await expect(UserModule.LogOut()).rejects.toThrow('LogOut: token is undefined!')
      })
    })

    describe('ChangeRoles', () => {
      it('should change roles and regenerate routes', async () => {
        const mockResponse = {
          data: {
            user: {
              roles: ['editor'],
              name: 'Editor',
              avatar: '',
              introduction: '',
              email: ''
            }
          }
        }
        vi.mocked(userApi.getUserInfo).mockResolvedValue(mockResponse)

        await UserModule.ChangeRoles('editor')

        expect(UserModule.token).toBe('editor-token')
        expect(cookies.setToken).toHaveBeenCalledWith('editor-token')
      })
    })
  })
})
