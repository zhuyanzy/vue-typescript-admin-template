import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  isValidUsername,
  isExternal,
  isArray,
  isValidURL
} from '@/utils/validate'

describe('validate.ts - 工具函数单元测试', () => {
  describe('isValidUsername', () => {
    it('应该对有效的用户名 "admin" 返回 true', () => {
      expect(isValidUsername('admin')).toBe(true)
    })

    it('应该对有效的用户名 "editor" 返回 true', () => {
      expect(isValidUsername('editor')).toBe(true)
    })

    it('应该对无效的用户名返回 false', () => {
      expect(isValidUsername('invalid_user')).toBe(false)
    })

    it('应该对空字符串返回 false', () => {
      expect(isValidUsername('')).toBe(false)
    })

    it('应该正确处理带空格的用户名（trim 后验证）', () => {
      expect(isValidUsername('  admin  ')).toBe(true)
      expect(isValidUsername('  admin')).toBe(true)
      expect(isValidUsername('admin  ')).toBe(true)
    })

    it('应该对大小写敏感的用户名返回 false', () => {
      expect(isValidUsername('Admin')).toBe(false)
      expect(isValidUsername('ADMIN')).toBe(false)
      expect(isValidUsername('Editor')).toBe(false)
    })
  })

  describe('isExternal', () => {
    it('应该对有效的 HTTPS URL 返回 true', () => {
      expect(isExternal('https://www.example.com')).toBe(true)
      expect(isExternal('https://example.com/path/to/page')).toBe(true)
    })

    it('应该对有效的 HTTP URL 返回 true', () => {
      expect(isExternal('http://www.example.com')).toBe(true)
      expect(isExternal('http://localhost:3000')).toBe(true)
    })

    it('应该对有效的 mailto 链接返回 true', () => {
      expect(isExternal('mailto:test@example.com')).toBe(true)
      expect(isExternal('mailto:admin@company.org')).toBe(true)
    })

    it('应该对有效的 tel 链接返回 true', () => {
      expect(isExternal('tel:+1234567890')).toBe(true)
      expect(isExternal('tel:1234567890')).toBe(true)
    })

    it('应该对内部路径返回 false', () => {
      expect(isExternal('/dashboard')).toBe(false)
      expect(isExternal('/user/profile')).toBe(false)
      expect(isExternal('dashboard')).toBe(false)
    })

    it('应该对无效的 URL 返回 false', () => {
      expect(isExternal('')).toBe(false)
      expect(isExternal('example.com')).toBe(false)
      expect(isExternal('ftp://example.com')).toBe(false)
    })
  })

  describe('isArray', () => {
    it('应该对数组字面量返回 true', () => {
      expect(isArray([1, 2, 3])).toBe(true)
      expect(isArray(['a', 'b', 'c'])).toBe(true)
      expect(isArray([])).toBe(true)
    })

    it('应该对 Array 构造函数创建的数组返回 true', () => {
      expect(isArray(new Array(1, 2, 3))).toBe(true)
      expect(isArray(new Array(5))).toBe(true)
    })

    it('应该对字符串返回 false', () => {
      expect(isArray('string')).toBe(false)
      expect(isArray('')).toBe(false)
    })

    it('应该对数字返回 false', () => {
      expect(isArray(123)).toBe(false)
      expect(isArray(0)).toBe(false)
    })

    it('应该对对象返回 false', () => {
      expect(isArray({})).toBe(false)
      expect(isArray({ length: 0 })).toBe(false)
    })

    it('应该对 null 和 undefined 返回 false', () => {
      expect(isArray(null)).toBe(false)
      expect(isArray(undefined)).toBe(false)
    })

    it('应该对类数组对象返回 false', () => {
      const arrayLike = {
        0: 'a',
        1: 'b',
        length: 2
      }
      expect(isArray(arrayLike)).toBe(false)
    })
  })

  describe('isValidURL', () => {
    it('应该对有效的 HTTPS URL 返回 true', () => {
      expect(isValidURL('https://www.example.com')).toBe(true)
      expect(isValidURL('https://example.com/path?query=value')).toBe(true)
    })

    it('应该对有效的 HTTP URL 返回 true', () => {
      expect(isValidURL('http://www.example.com')).toBe(true)
      expect(isValidURL('http://example.com')).toBe(true)
    })

    it('应该对有效的 FTP URL 返回 true', () => {
      expect(isValidURL('ftp://ftp.example.com')).toBe(true)
    })

    it('应该对带端口的 URL 返回 true', () => {
      expect(isValidURL('http://localhost:8080')).toBe(true)
      expect(isValidURL('https://example.com:443')).toBe(true)
    })

    it('应该对带查询参数的 URL 返回 true', () => {
      expect(isValidURL('https://example.com?param=value')).toBe(true)
      expect(isValidURL('https://example.com?a=1&b=2&c=3')).toBe(true)
    })

    it('应该对带锚点的 URL 返回 true', () => {
      expect(isValidURL('https://example.com#section')).toBe(true)
    })

    it('应该对无效的 URL 返回 false', () => {
      expect(isValidURL('')).toBe(false)
      expect(isValidURL('example.com')).toBe(false)
      expect(isValidURL('www.example.com')).toBe(false)
      expect(isValidURL('invalid-url')).toBe(false)
    })

    it('应该对不带协议的 URL 返回 false', () => {
      expect(isValidURL('://example.com')).toBe(false)
    })

    it('应该对 IP 地址 URL 返回 true', () => {
      expect(isValidURL('http://192.168.1.1')).toBe(true)
      expect(isValidURL('https://127.0.0.1:3000')).toBe(true)
    })
  })
})
