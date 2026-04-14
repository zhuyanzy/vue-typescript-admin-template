import Cookies from 'js-cookie'
import {
  getSidebarStatus,
  setSidebarStatus,
  getLanguage,
  setLanguage,
  getSize,
  setSize,
  getToken,
  setToken,
  removeToken
} from '@/utils/cookies'

// Mock js-cookie
jest.mock('js-cookie', () => ({
  get: jest.fn(),
  set: jest.fn(),
  remove: jest.fn()
}))

describe('Utils:cookies', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Sidebar Status', () => {
    it('getSidebarStatus should retrieve sidebar status from cookies', () => {
      const mockStatus = 'opened'
      ;(Cookies.get as jest.Mock).mockReturnValue(mockStatus)

      const result = getSidebarStatus()

      expect(Cookies.get).toHaveBeenCalledWith('sidebar_status')
      expect(result).toBe(mockStatus)
    })

    it('getSidebarStatus should return undefined when no status is set', () => {
      ;(Cookies.get as jest.Mock).mockReturnValue(undefined)

      const result = getSidebarStatus()

      expect(result).toBeUndefined()
    })

    it('setSidebarStatus should save sidebar status to cookies', () => {
      const status = 'closed'

      setSidebarStatus(status)

      expect(Cookies.set).toHaveBeenCalledWith('sidebar_status', status)
    })
  })

  describe('Language', () => {
    it('getLanguage should retrieve language from cookies', () => {
      const mockLanguage = 'zh'
      ;(Cookies.get as jest.Mock).mockReturnValue(mockLanguage)

      const result = getLanguage()

      expect(Cookies.get).toHaveBeenCalledWith('language')
      expect(result).toBe(mockLanguage)
    })

    it('setLanguage should save language to cookies', () => {
      const language = 'en'

      setLanguage(language)

      expect(Cookies.set).toHaveBeenCalledWith('language', language)
    })
  })

  describe('Size', () => {
    it('getSize should retrieve size from cookies', () => {
      const mockSize = 'medium'
      ;(Cookies.get as jest.Mock).mockReturnValue(mockSize)

      const result = getSize()

      expect(Cookies.get).toHaveBeenCalledWith('size')
      expect(result).toBe(mockSize)
    })

    it('setSize should save size to cookies', () => {
      const size = 'small'

      setSize(size)

      expect(Cookies.set).toHaveBeenCalledWith('size', size)
    })
  })

  describe('Token', () => {
    it('getToken should retrieve token from cookies', () => {
      const mockToken = 'test-token-123'
      ;(Cookies.get as jest.Mock).mockReturnValue(mockToken)

      const result = getToken()

      expect(Cookies.get).toHaveBeenCalledWith('vue_typescript_admin_access_token')
      expect(result).toBe(mockToken)
    })

    it('getToken should return undefined when no token exists', () => {
      ;(Cookies.get as jest.Mock).mockReturnValue(undefined)

      const result = getToken()

      expect(result).toBeUndefined()
    })

    it('setToken should save token to cookies', () => {
      const token = 'new-token-456'

      setToken(token)

      expect(Cookies.set).toHaveBeenCalledWith('vue_typescript_admin_access_token', token)
    })

    it('removeToken should remove token from cookies', () => {
      removeToken()

      expect(Cookies.remove).toHaveBeenCalledWith('vue_typescript_admin_access_token')
    })
  })
})
