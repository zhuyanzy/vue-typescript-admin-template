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

vi.mock('js-cookie', () => ({
  default: {
    get: vi.fn(),
    set: vi.fn(),
    remove: vi.fn()
  }
}))

describe('Utils: cookies', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Sidebar Status', () => {
    it('getSidebarStatus should call Cookies.get with correct key', () => {
      vi.mocked(Cookies.get).mockReturnValue('opened')
      const result = getSidebarStatus()
      expect(Cookies.get).toHaveBeenCalledWith('sidebar_status')
      expect(result).toBe('opened')
    })

    it('setSidebarStatus should call Cookies.set with correct key and value', () => {
      setSidebarStatus('closed')
      expect(Cookies.set).toHaveBeenCalledWith('sidebar_status', 'closed')
    })
  })

  describe('Language', () => {
    it('getLanguage should call Cookies.get with correct key', () => {
      vi.mocked(Cookies.get).mockReturnValue('en')
      const result = getLanguage()
      expect(Cookies.get).toHaveBeenCalledWith('language')
      expect(result).toBe('en')
    })

    it('setLanguage should call Cookies.set with correct key and value', () => {
      setLanguage('zh')
      expect(Cookies.set).toHaveBeenCalledWith('language', 'zh')
    })
  })

  describe('Size', () => {
    it('getSize should call Cookies.get with correct key', () => {
      vi.mocked(Cookies.get).mockReturnValue('medium')
      const result = getSize()
      expect(Cookies.get).toHaveBeenCalledWith('size')
      expect(result).toBe('medium')
    })

    it('setSize should call Cookies.set with correct key and value', () => {
      setSize('small')
      expect(Cookies.set).toHaveBeenCalledWith('size', 'small')
    })
  })

  describe('Token', () => {
    it('getToken should call Cookies.get with correct key', () => {
      vi.mocked(Cookies.get).mockReturnValue('mock-token-123')
      const result = getToken()
      expect(Cookies.get).toHaveBeenCalledWith('vue_typescript_admin_access_token')
      expect(result).toBe('mock-token-123')
    })

    it('setToken should call Cookies.set with correct key and value', () => {
      const testToken = 'test-access-token-456'
      setToken(testToken)
      expect(Cookies.set).toHaveBeenCalledWith('vue_typescript_admin_access_token', testToken)
    })

    it('removeToken should call Cookies.remove with correct key', () => {
      removeToken()
      expect(Cookies.remove).toHaveBeenCalledWith('vue_typescript_admin_access_token')
    })
  })
})
