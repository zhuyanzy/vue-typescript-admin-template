import {
  isValidUsername,
  isExternal,
  isArray,
  isValidURL
} from '@/utils/validate'

describe('Utils:validate', () => {
  describe('isValidUsername', () => {
    it('should return true for valid username "admin"', () => {
      expect(isValidUsername('admin')).toBe(true)
    })

    it('should return true for valid username "editor"', () => {
      expect(isValidUsername('editor')).toBe(true)
    })

    it('should return false for invalid username', () => {
      expect(isValidUsername('user')).toBe(false)
      expect(isValidUsername('test')).toBe(false)
      expect(isValidUsername('xxxx')).toBe(false)
    })

    it('should handle username with whitespace', () => {
      expect(isValidUsername('  admin  ')).toBe(true)
      expect(isValidUsername('  editor  ')).toBe(true)
    })

    it('should be case sensitive', () => {
      expect(isValidUsername('Admin')).toBe(false)
      expect(isValidUsername('EDITOR')).toBe(false)
    })

    it('should return false for empty string', () => {
      expect(isValidUsername('')).toBe(false)
    })

    it('should return false for special characters', () => {
      expect(isValidUsername('admin@123')).toBe(false)
      expect(isValidUsername('editor!')).toBe(false)
    })
  })

  describe('isExternal', () => {
    it('should return true for HTTP URLs', () => {
      expect(isExternal('http://www.example.com')).toBe(true)
      expect(isExternal('http://localhost:8080')).toBe(true)
    })

    it('should return true for HTTPS URLs', () => {
      expect(isExternal('https://www.armour.com/')).toBe(true)
      expect(isExternal('https://github.com/user/repo')).toBe(true)
    })

    it('should return true for mailto links', () => {
      expect(isExternal('mailto:someone@test.com')).toBe(true)
      expect(isExternal('mailto:support@example.com')).toBe(true)
    })

    it('should return true for tel links', () => {
      expect(isExternal('tel:+1234567890')).toBe(true)
      expect(isExternal('tel:123-456-7890')).toBe(true)
    })

    it('should return false for internal paths', () => {
      expect(isExternal('/dashboard')).toBe(false)
      expect(isExternal('/users/profile')).toBe(false)
    })

    it('should return false for relative paths', () => {
      expect(isExternal('./components/Button')).toBe(false)
      expect(isExternal('../assets/logo.png')).toBe(false)
    })

    it('should return false for plain strings', () => {
      expect(isExternal('123aBC')).toBe(false)
      expect(isExternal('random-text')).toBe(false)
    })

    it('should return false for empty string', () => {
      expect(isExternal('')).toBe(false)
    })

    it('should handle URLs with query parameters', () => {
      expect(isExternal('https://example.com?query=value')).toBe(true)
      expect(isExternal('http://localhost:3000?test=1&foo=bar')).toBe(true)
    })
  })

  describe('isArray', () => {
    it('should return true for arrays', () => {
      expect(isArray([])).toBe(true)
      expect(isArray([1, 2, 3])).toBe(true)
      expect(isArray(['a', 'b'])).toBe(true)
      expect(isArray([{ key: 'value' }])).toBe(true)
    })

    it('should return false for non-arrays', () => {
      expect(isArray({})).toBe(false)
      expect(isArray('string')).toBe(false)
      expect(isArray(123)).toBe(false)
      expect(isArray(null)).toBe(false)
      expect(isArray(undefined)).toBe(false)
    })

    it('should return false for array-like objects', () => {
      const arrayLike = { 0: 'a', 1: 'b', length: 2 }
      expect(isArray(arrayLike)).toBe(false)
    })

    it('should handle nested arrays', () => {
      expect(isArray([[1, 2], [3, 4]])).toBe(true)
    })
  })

  describe('isValidURL', () => {
    it('should return true for valid HTTP URLs', () => {
      expect(isValidURL('http://www.example.com')).toBe(true)
      expect(isValidURL('http://localhost:8080')).toBe(true)
    })

    it('should return true for valid HTTPS URLs', () => {
      expect(isValidURL('https://www.example.com')).toBe(true)
      expect(isValidURL('https://github.com/user/repo')).toBe(true)
    })

    it('should return true for valid FTP URLs', () => {
      expect(isValidURL('ftp://ftp.example.com/file.txt')).toBe(true)
    })

    it('should return true for URLs with ports', () => {
      expect(isValidURL('https://example.com:8080')).toBe(true)
      expect(isValidURL('http://localhost:3000/api')).toBe(true)
    })

    it('should return true for URLs with paths', () => {
      expect(isValidURL('https://example.com/path/to/resource')).toBe(true)
      expect(isValidURL('https://api.example.com/v1/users')).toBe(true)
    })

    it('should return true for URLs with query strings', () => {
      expect(isValidURL('https://example.com?key=value')).toBe(true)
      expect(isValidURL('https://example.com?a=1&b=2')).toBe(true)
    })

    it('should return true for URLs with fragments', () => {
      expect(isValidURL('https://example.com#section')).toBe(true)
    })

    it('should return false for invalid URLs', () => {
      expect(isValidURL('not-a-url')).toBe(false)
      expect(isValidURL('www.example.com')).toBe(false) // Missing protocol
      expect(isValidURL('')).toBe(false)
    })

    it('should return false for JavaScript URLs', () => {
      expect(isValidURL('javascript:alert(1)')).toBe(false)
    })

    it('should return false for data URLs', () => {
      expect(isValidURL('data:text/plain;base64,SGVsbG8=')).toBe(false)
    })

    it('should handle various TLDs', () => {
      expect(isValidURL('https://example.com')).toBe(true)
      expect(isValidURL('https://example.org')).toBe(true)
      expect(isValidURL('https://example.net')).toBe(true)
      expect(isValidURL('https://example.io')).toBe(true)
      expect(isValidURL('https://example.co.uk')).toBe(true)
    })

    it('should handle URLs with authentication', () => {
      expect(isValidURL('https://user:pass@example.com')).toBe(true)
    })

    it('should handle IP addresses', () => {
      expect(isValidURL('http://192.168.1.1')).toBe(true)
      expect(isValidURL('http://127.0.0.1:8080')).toBe(true)
    })
  })
})
