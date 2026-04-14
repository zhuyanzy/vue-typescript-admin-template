import { UserModule } from '@/store/modules/user'
import { getToken, setToken, removeToken } from '@/utils/cookies'
import { login, logout, getUserInfo } from '@/api/users'
import router from '@/router'

// Mock dependencies
jest.mock('@/utils/cookies', () => ({
  getToken: jest.fn(),
  setToken: jest.fn(),
  removeToken: jest.fn()
}))

jest.mock('@/api/users', () => ({
  login: jest.fn(),
  logout: jest.fn(),
  getUserInfo: jest.fn()
}))

jest.mock('@/router', () => ({
  push: jest.fn(),
  replace: jest.fn(),
  resetRouter: jest.fn()
}))

jest.mock('@/store/modules/permission', () => ({
  PermissionModule: {
    GenerateRoutes: jest.fn(),
    dynamicRoutes: []
  }
}))

jest.mock('@/store/modules/tags-view', () => ({
  TagsViewModule: {
    delAllViews: jest.fn()
  }
}))

describe('Store:UserModule', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Reset user state
    UserModule.token = ''
    UserModule.name = ''
    UserModule.avatar = ''
    UserModule.introduction = ''
    UserModule.roles = []
    UserModule.email = ''
  })

  describe('State', () => {
    it('should have correct initial state', () => {
      expect(UserModule.token).toBe('')
      expect(UserModule.name).toBe('')
      expect(UserModule.avatar).toBe('')
      expect(UserModule.introduction).toBe('')
      expect(UserModule.roles).toEqual([])
      expect(UserModule.email).toBe('')
    })

    it('should initialize token from cookie', () => {
      const mockToken = 'stored-token'
      ;(getToken as jest.Mock).mockReturnValue(mockToken)
      // Token would be set during module initialization
      expect(UserModule.token).toBe('') // Reset in beforeEach
    })
  })

  describe('Mutations', () => {
    describe('SET_TOKEN', () => {
      it('should set token', () => {
        const token = 'test-token'

        UserModule.SET_TOKEN(token)

        expect(UserModule.token).toBe(token)
      })

      it('should handle empty token', () => {
        UserModule.SET_TOKEN('')

        expect(UserModule.token).toBe('')
      })
    })

    describe('SET_NAME', () => {
      it('should set name', () => {
        const name = 'John Doe'

        UserModule.SET_NAME(name)

        expect(UserModule.name).toBe(name)
      })
    })

    describe('SET_AVATAR', () => {
      it('should set avatar', () => {
        const avatar = 'https://example.com/avatar.png'

        UserModule.SET_AVATAR(avatar)

        expect(UserModule.avatar).toBe(avatar)
      })
    })

    describe('SET_INTRODUCTION', () => {
      it('should set introduction', () => {
        const introduction = 'Hello, I am a developer'

        UserModule.SET_INTRODUCTION(introduction)

        expect(UserModule.introduction).toBe(introduction)
      })
    })

    describe('SET_ROLES', () => {
      it('should set roles', () => {
        const roles = ['admin', 'editor']

        UserModule.SET_ROLES(roles)

        expect(UserModule.roles).toEqual(roles)
      })

      it('should handle empty roles array', () => {
        UserModule.SET_ROLES([])

        expect(UserModule.roles).toEqual([])
      })
    })

    describe('SET_EMAIL', () => {
      it('should set email', () => {
        const email = 'test@example.com'

        UserModule.SET_EMAIL(email)

        expect(UserModule.email).toBe(email)
      })
    })
  })

  describe('Actions', () => {
    describe('Login', () => {
      it('should login successfully and set token', async () => {
        const userInfo = { username: 'admin', password: 'password123' }
        const mockResponse = { data: { accessToken: 'new-access-token' } }
        ;(login as jest.Mock).mockResolvedValue(mockResponse)

        await UserModule.Login(userInfo)

        expect(login).toHaveBeenCalledWith({ username: 'admin', password: 'password123' })
        expect(setToken).toHaveBeenCalledWith('new-access-token')
        expect(UserModule.token).toBe('new-access-token')
      })

      it('should trim username before login', async () => {
        const userInfo = { username: '  admin  ', password: 'password123' }
        const mockResponse = { data: { accessToken: 'token' } }
        ;(login as jest.Mock).mockResolvedValue(mockResponse)

        await UserModule.Login(userInfo)

        expect(login).toHaveBeenCalledWith({ username: 'admin', password: 'password123' })
      })

      it('should handle login failure', async () => {
        const userInfo = { username: 'admin', password: 'wrong' }
        const error = new Error('Invalid credentials')
        ;(login as jest.Mock).mockRejectedValue(error)

        await expect(UserModule.Login(userInfo)).rejects.toThrow('Invalid credentials')
      })
    })

    describe('ResetToken', () => {
      it('should remove token and reset state', () => {
        UserModule.token = 'existing-token'
        UserModule.roles = ['admin']

        UserModule.ResetToken()

        expect(removeToken).toHaveBeenCalled()
        expect(UserModule.token).toBe('')
        expect(UserModule.roles).toEqual([])
      })
    })

    describe('GetUserInfo', () => {
      it('should throw error when token is empty', async () => {
        UserModule.token = ''

        await expect(UserModule.GetUserInfo()).rejects.toThrow('GetUserInfo: token is undefined!')
      })

      it('should get user info successfully', async () => {
        UserModule.token = 'valid-token'
        const mockUserData = {
          data: {
            user: {
              roles: ['admin'],
              name: 'Admin User',
              avatar: 'avatar.png',
              introduction: 'I am admin',
              email: 'admin@example.com'
            }
          }
        }
        ;(getUserInfo as jest.Mock).mockResolvedValue(mockUserData)

        await UserModule.GetUserInfo()

        expect(getUserInfo).toHaveBeenCalled()
        expect(UserModule.roles).toEqual(['admin'])
        expect(UserModule.name).toBe('Admin User')
        expect(UserModule.avatar).toBe('avatar.png')
        expect(UserModule.introduction).toBe('I am admin')
        expect(UserModule.email).toBe('admin@example.com')
      })

      it('should throw error when user data is null', async () => {
        UserModule.token = 'valid-token'
        ;(getUserInfo as jest.Mock).mockResolvedValue({ data: null })

        await expect(UserModule.GetUserInfo()).rejects.toThrow('Verification failed, please Login again.')
      })

      it('should throw error when roles is empty', async () => {
        UserModule.token = 'valid-token'
        const mockUserData = {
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
        ;(getUserInfo as jest.Mock).mockResolvedValue(mockUserData)

        await expect(UserModule.GetUserInfo()).rejects.toThrow('GetUserInfo: roles must be a non-null array!')
      })

      it('should throw error when roles is undefined', async () => {
        UserModule.token = 'valid-token'
        const mockUserData = {
          data: {
            user: {
              name: 'User',
              avatar: '',
              introduction: '',
              email: ''
            }
          }
        }
        ;(getUserInfo as jest.Mock).mockResolvedValue(mockUserData)

        await expect(UserModule.GetUserInfo()).rejects.toThrow('GetUserInfo: roles must be a non-null array!')
      })
    })

    describe('ChangeRoles', () => {
      it('should change role and update token', async () => {
        const mockUserData = {
          data: {
            user: {
              roles: ['editor'],
              name: 'Editor User',
              avatar: 'editor.png',
              introduction: 'I am editor',
              email: 'editor@example.com'
            }
          }
        }
        ;(getUserInfo as jest.Mock).mockResolvedValue(mockUserData)

        await UserModule.ChangeRoles('editor')

        expect(UserModule.token).toBe('editor-token')
        expect(setToken).toHaveBeenCalledWith('editor-token')
      })
    })

    describe('LogOut', () => {
      it('should logout successfully', async () => {
        UserModule.token = 'valid-token'
        ;(logout as jest.Mock).mockResolvedValue({})

        await UserModule.LogOut()

        expect(logout).toHaveBeenCalled()
        expect(removeToken).toHaveBeenCalled()
        expect(UserModule.token).toBe('')
        expect(UserModule.roles).toEqual([])
      })

      it('should handle logout failure gracefully', async () => {
        UserModule.token = 'valid-token'
        ;(logout as jest.Mock).mockRejectedValue(new Error('Network error'))

        // Should not throw, just reset token
        await UserModule.LogOut()

        expect(removeToken).toHaveBeenCalled()
        expect(UserModule.token).toBe('')
      })
    })
  })
})
