import { isValidUsername, isExternal, isArray, isValidURL } from '@/utils/validate'

describe('Utils: validate', () => {
  describe('isValidUsername', () => {
    it('should return true for valid usernames', () => {
      expect(isValidUsername('admin')).toBe(true)
      expect(isValidUsername('editor')).toBe(true)
    })

    it('should return false for invalid usernames', () => {
      expect(isValidUsername('user')).toBe(false)
      expect(isValidUsername('guest')).toBe(false)
      expect(isValidUsername('')).toBe(false)
    })

    it('should trim whitespace before validation', () => {
      expect(isValidUsername('  admin  ')).toBe(true)
      expect(isValidUsername(' editor ')).toBe(true)
    })
  })

  describe('isExternal', () => {
    it('should return true for HTTP URLs', () => {
      expect(isExternal('http://example.com')).toBe(true)
      expect(isExternal('https://example.com')).toBe(true)
    })

    it('should return true for mailto links', () => {
      expect(isExternal('mailto:user@example.com')).toBe(true)
    })

    it('should return true for tel links', () => {
      expect(isExternal('tel:+1234567890')).toBe(true)
    })

    it('should return false for internal paths', () => {
      expect(isExternal('/dashboard')).toBe(false)
      expect(isExternal('./components/Button')).toBe(false)
      expect(isExternal('@/utils')).toBe(false)
      expect(isExternal('#hash')).toBe(false)
    })

    it('should return false for relative paths', () => {
      expect(isExternal('dashboard/users')).toBe(false)
    })
  })

  describe('isArray', () => {
    it('should return true for arrays', () => {
      expect(isArray([])).toBe(true)
      expect(isArray([1, 2, 3])).toBe(true)
      expect(isArray(['a', 'b', 'c'])).toBe(true)
      expect(isArray(new Array(5))).toBe(true)
    })

    it('should return false for non-arrays', () => {
      expect(isArray({})).toBe(false)
      expect(isArray('string')).toBe(false)
      expect(isArray(123)).toBe(false)
      expect(isArray(null)).toBe(false)
      expect(isArray(undefined)).toBe(false)
      expect(isArray(function() {})).toBe(false)
    })

    it('should handle Array.isArray polyfill scenario', () => {
      const originalIsArray = Array.isArray
      Array.isArray = undefined as any

      expect(isArray([])).toBe(true)
      expect(isArray({})).toBe(false)

      Array.isArray = originalIsArray
    })
  })

  describe('isValidURL', () => {
    it('should return true for valid HTTP URLs', () => {
      expect(isValidURL('http://example.com')).toBe(true)
      expect(isValidURL('https://example.com')).toBe(true)
      expect(isValidURL('https://sub.domain.example.com/path')).toBe(true)
      expect(isValidURL('http://example.com:8080/path')).toBe(true)
    })

    it('should return true for valid FTP URLs', () => {
      expect(isValidURL('ftp://ftp.example.com')).toBe(true)
    })

    it('should return true for URLs with IP addresses', () => {
      expect(isValidURL('http://192.168.1.1')).toBe(true)
      expect(isValidURL('http://255.255.255.255')).toBe(true)
    })

    it('should return true for URLs with query parameters', () => {
      expect(isValidURL('https://example.com/search?q=test&page=1')).toBe(true)
    })

    it('should return false for invalid URLs', () => {
      expect(isValidURL('not-a-url')).toBe(false)
      expect(isValidURL('http://')).toBe(false)
      expect(isValidURL('')).toBe(false)
    })

    it('should return false for malformed IP addresses', () => {
      expect(isValidURL('http://256.256.256.256')).toBe(false)
    })
  })
})
