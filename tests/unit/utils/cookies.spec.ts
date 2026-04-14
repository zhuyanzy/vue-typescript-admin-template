import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

vi.mock('js-cookie', () => ({
  default: {
    get: vi.fn(),
    set: vi.fn(),
    remove: vi.fn()
  }
}))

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

const mockCookiesGet = vi.mocked(Cookies.get)
const mockCookiesSet = vi.mocked(Cookies.set)
const mockCookiesRemove = vi.mocked(Cookies.remove)

describe('cookies.ts - Cookie 工具函数测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('sidebar_status 操作', () => {
    describe('getSidebarStatus', () => {
      it('应该正确获取侧边栏状态', () => {
        mockCookiesGet.mockReturnValue('opened')
        const result = getSidebarStatus()
        expect(result).toBe('opened')
        expect(mockCookiesGet).toHaveBeenCalledWith('sidebar_status')
      })

      it('应该返回 undefined 当 cookie 不存在时', () => {
        mockCookiesGet.mockReturnValue(undefined)
        const result = getSidebarStatus()
        expect(result).toBeUndefined()
      })

      it('应该返回 closed 状态', () => {
        mockCookiesGet.mockReturnValue('closed')
        const result = getSidebarStatus()
        expect(result).toBe('closed')
      })
    })

    describe('setSidebarStatus', () => {
      it('应该正确设置侧边栏状态为 opened', () => {
        setSidebarStatus('opened')
        expect(mockCookiesSet).toHaveBeenCalledWith('sidebar_status', 'opened')
      })

      it('应该正确设置侧边栏状态为 closed', () => {
        setSidebarStatus('closed')
        expect(mockCookiesSet).toHaveBeenCalledWith('sidebar_status', 'closed')
      })

      it('应该正确设置空字符串状态', () => {
        setSidebarStatus('')
        expect(mockCookiesSet).toHaveBeenCalledWith('sidebar_status', '')
      })
    })
  })

  describe('language 操作', () => {
    describe('getLanguage', () => {
      it('应该正确获取语言设置', () => {
        mockCookiesGet.mockReturnValue('en')
        const result = getLanguage()
        expect(result).toBe('en')
        expect(mockCookiesGet).toHaveBeenCalledWith('language')
      })

      it('应该返回中文语言设置', () => {
        mockCookiesGet.mockReturnValue('zh')
        const result = getLanguage()
        expect(result).toBe('zh')
      })

      it('应该返回 undefined 当语言设置不存在时', () => {
        mockCookiesGet.mockReturnValue(undefined)
        const result = getLanguage()
        expect(result).toBeUndefined()
      })

      it('应该支持日语语言设置', () => {
        mockCookiesGet.mockReturnValue('ja')
        const result = getLanguage()
        expect(result).toBe('ja')
      })

      it('应该支持韩语语言设置', () => {
        mockCookiesGet.mockReturnValue('ko')
        const result = getLanguage()
        expect(result).toBe('ko')
      })
    })

    describe('setLanguage', () => {
      it('应该正确设置英文语言', () => {
        setLanguage('en')
        expect(mockCookiesSet).toHaveBeenCalledWith('language', 'en')
      })

      it('应该正确设置中文语言', () => {
        setLanguage('zh')
        expect(mockCookiesSet).toHaveBeenCalledWith('language', 'zh')
      })

      it('应该正确设置西班牙语语言', () => {
        setLanguage('es')
        expect(mockCookiesSet).toHaveBeenCalledWith('language', 'es')
      })

      it('应该正确设置意大利语语言', () => {
        setLanguage('it')
        expect(mockCookiesSet).toHaveBeenCalledWith('language', 'it')
      })
    })
  })

  describe('size 操作', () => {
    describe('getSize', () => {
      it('应该正确获取尺寸设置', () => {
        mockCookiesGet.mockReturnValue('medium')
        const result = getSize()
        expect(result).toBe('medium')
        expect(mockCookiesGet).toHaveBeenCalledWith('size')
      })

      it('应该返回 small 尺寸', () => {
        mockCookiesGet.mockReturnValue('small')
        const result = getSize()
        expect(result).toBe('small')
      })

      it('应该返回 mini 尺寸', () => {
        mockCookiesGet.mockReturnValue('mini')
        const result = getSize()
        expect(result).toBe('mini')
      })

      it('应该返回 undefined 当尺寸设置不存在时', () => {
        mockCookiesGet.mockReturnValue(undefined)
        const result = getSize()
        expect(result).toBeUndefined()
      })
    })

    describe('setSize', () => {
      it('应该正确设置 medium 尺寸', () => {
        setSize('medium')
        expect(mockCookiesSet).toHaveBeenCalledWith('size', 'medium')
      })

      it('应该正确设置 small 尺寸', () => {
        setSize('small')
        expect(mockCookiesSet).toHaveBeenCalledWith('size', 'small')
      })

      it('应该正确设置 mini 尺寸', () => {
        setSize('mini')
        expect(mockCookiesSet).toHaveBeenCalledWith('size', 'mini')
      })

      it('应该正确设置 large 尺寸', () => {
        setSize('large')
        expect(mockCookiesSet).toHaveBeenCalledWith('size', 'large')
      })
    })
  })

  describe('token 操作', () => {
    const tokenKey = 'vue_typescript_admin_access_token'

    describe('getToken', () => {
      it('应该正确获取 token', () => {
        mockCookiesGet.mockReturnValue('test-token-123')
        const result = getToken()
        expect(result).toBe('test-token-123')
        expect(mockCookiesGet).toHaveBeenCalledWith(tokenKey)
      })

      it('应该返回 undefined 当 token 不存在时', () => {
        mockCookiesGet.mockReturnValue(undefined)
        const result = getToken()
        expect(result).toBeUndefined()
      })

      it('应该返回空字符串当 token 为空时', () => {
        mockCookiesGet.mockReturnValue('')
        const result = getToken()
        expect(result).toBe('')
      })

      it('应该正确获取 JWT 格式的 token', () => {
        const jwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U'
        mockCookiesGet.mockReturnValue(jwtToken)
        const result = getToken()
        expect(result).toBe(jwtToken)
      })

      it('应该正确获取 Bearer token', () => {
        mockCookiesGet.mockReturnValue('Bearer abc123xyz')
        const result = getToken()
        expect(result).toBe('Bearer abc123xyz')
      })
    })

    describe('setToken', () => {
      it('应该正确设置 token', () => {
        setToken('new-token-456')
        expect(mockCookiesSet).toHaveBeenCalledWith(tokenKey, 'new-token-456')
      })

      it('应该正确设置空 token', () => {
        setToken('')
        expect(mockCookiesSet).toHaveBeenCalledWith(tokenKey, '')
      })

      it('应该正确设置 JWT token', () => {
        const jwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test'
        setToken(jwtToken)
        expect(mockCookiesSet).toHaveBeenCalledWith(tokenKey, jwtToken)
      })

      it('应该正确设置长 token', () => {
        const longToken = 'a'.repeat(500)
        setToken(longToken)
        expect(mockCookiesSet).toHaveBeenCalledWith(tokenKey, longToken)
      })
    })

    describe('removeToken', () => {
      it('应该正确移除 token', () => {
        removeToken()
        expect(mockCookiesRemove).toHaveBeenCalledWith(tokenKey)
      })

      it('应该能够多次调用 removeToken', () => {
        removeToken()
        removeToken()
        removeToken()
        expect(mockCookiesRemove).toHaveBeenCalledTimes(3)
      })
    })
  })

  describe('完整 Cookie 操作流程测试', () => {
    it('应该完成完整的 token 生命周期：设置 -> 获取 -> 移除', () => {
      mockCookiesSet.mockClear()
      mockCookiesGet.mockClear()
      mockCookiesRemove.mockClear()

      setToken('lifecycle-token')
      expect(mockCookiesSet).toHaveBeenCalledWith(tokenKey, 'lifecycle-token')

      mockCookiesGet.mockReturnValue('lifecycle-token')
      const token = getToken()
      expect(token).toBe('lifecycle-token')

      removeToken()
      expect(mockCookiesRemove).toHaveBeenCalledWith(tokenKey)
    })

    it('应该完成完整的语言设置流程', () => {
      setLanguage('zh')
      expect(mockCookiesSet).toHaveBeenCalledWith('language', 'zh')

      mockCookiesGet.mockReturnValue('zh')
      const lang = getLanguage()
      expect(lang).toBe('zh')
    })

    it('应该完成完整的尺寸设置流程', () => {
      setSize('small')
      expect(mockCookiesSet).toHaveBeenCalledWith('size', 'small')

      mockCookiesGet.mockReturnValue('small')
      const size = getSize()
      expect(size).toBe('small')
    })

    it('应该完成完整的侧边栏状态流程', () => {
      setSidebarStatus('closed')
      expect(mockCookiesSet).toHaveBeenCalledWith('sidebar_status', 'closed')

      mockCookiesGet.mockReturnValue('closed')
      const status = getSidebarStatus()
      expect(status).toBe('closed')
    })
  })

  describe('边界情况测试', () => {
    it('应该处理特殊字符的 token', () => {
      const specialToken = 'token-with-special-chars!@#$%^&*()'
      setToken(specialToken)
      expect(mockCookiesSet).toHaveBeenCalledWith(tokenKey, specialToken)
    })

    it('应该处理 Unicode 字符的语言代码', () => {
      setLanguage('zh-CN')
      expect(mockCookiesSet).toHaveBeenCalledWith('language', 'zh-CN')
    })

    it('应该处理空值设置', () => {
      setToken('')
      setLanguage('')
      setSize('')
      setSidebarStatus('')

      expect(mockCookiesSet).toHaveBeenCalledTimes(4)
    })

    it('应该处理多次连续设置', () => {
      setToken('token1')
      setToken('token2')
      setToken('token3')

      expect(mockCookiesSet).toHaveBeenCalledTimes(3)
    })
  })
})

const tokenKey = 'vue_typescript_admin_access_token'
