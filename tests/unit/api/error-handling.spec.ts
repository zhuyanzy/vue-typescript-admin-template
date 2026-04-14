import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import { flushPromises } from '@vue/test-utils'

vi.mock('axios')

describe('API 异常处理测试', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('网络超时处理', () => {
    it('应该正确处理请求超时', async () => {
      const timeoutError = new Error('timeout of 5000ms exceeded')
      ;(timeoutError as Error & { code: string }).code = 'ECONNABORTED'
      vi.mocked(axios.request).mockRejectedValueOnce(timeoutError)

      try {
        await axios.request({ url: '/api/articles', timeout: 5000 })
      } catch (error) {
        const err = error as Error & { code: string }
        expect(err.code).toBe('ECONNABORTED')
        expect(err.message).toContain('timeout')
      }
    })

    it('应该正确处理长时间运行的请求', async () => {
      vi.mocked(axios.request).mockImplementationOnce(
        () => new Promise((_, reject) => {
          setTimeout(() => {
            const error = new Error('timeout of 10000ms exceeded')
            ;(error as Error & { code: string }).code = 'ECONNABORTED'
            reject(error)
          }, 100)
        })
      )

      try {
        await axios.request({ url: '/api/slow-endpoint', timeout: 10000 })
      } catch (error) {
        const err = error as Error & { code: string }
        expect(err.code).toBe('ECONNABORTED')
      }
    })

    it('应该在超时后提供用户友好的错误信息', async () => {
      const timeoutError = new Error('timeout of 5000ms exceeded')
      ;(timeoutError as Error & { code: string }).code = 'ECONNABORTED'

      vi.mocked(axios.request).mockRejectedValueOnce(timeoutError)

      const getErrorMessage = (error: Error & { code?: string }): string => {
        if (error.code === 'ECONNABORTED') {
          return '请求超时，请检查网络连接后重试'
        }
        return '请求失败，请稍后重试'
      }

      try {
        await axios.request({ url: '/api/test' })
      } catch (error) {
        const message = getErrorMessage(error as Error & { code?: string })
        expect(message).toBe('请求超时，请检查网络连接后重试')
      }
    })
  })

  describe('服务器错误处理', () => {
    it('应该正确处理 500 服务器内部错误', async () => {
      const serverError = {
        response: {
          status: 500,
          data: { message: 'Internal Server Error' }
        }
      }
      vi.mocked(axios.request).mockRejectedValueOnce(serverError)

      try {
        await axios.request({ url: '/api/articles' })
      } catch (error) {
        const err = error as { response: { status: number; data: { message: string } } }
        expect(err.response.status).toBe(500)
        expect(err.response.data.message).toBe('Internal Server Error')
      }
    })

    it('应该正确处理 502 网关错误', async () => {
      const gatewayError = {
        response: {
          status: 502,
          data: { message: 'Bad Gateway' }
        }
      }
      vi.mocked(axios.request).mockRejectedValueOnce(gatewayError)

      try {
        await axios.request({ url: '/api/articles' })
      } catch (error) {
        const err = error as { response: { status: number } }
        expect(err.response.status).toBe(502)
      }
    })

    it('应该正确处理 503 服务不可用错误', async () => {
      const serviceUnavailableError = {
        response: {
          status: 503,
          data: { message: 'Service Unavailable' }
        }
      }
      vi.mocked(axios.request).mockRejectedValueOnce(serviceUnavailableError)

      try {
        await axios.request({ url: '/api/articles' })
      } catch (error) {
        const err = error as { response: { status: number } }
        expect(err.response.status).toBe(503)
      }
    })

    it('应该正确处理 504 网关超时错误', async () => {
      const gatewayTimeoutError = {
        response: {
          status: 504,
          data: { message: 'Gateway Timeout' }
        }
      }
      vi.mocked(axios.request).mockRejectedValueOnce(gatewayTimeoutError)

      try {
        await axios.request({ url: '/api/articles' })
      } catch (error) {
        const err = error as { response: { status: number } }
        expect(err.response.status).toBe(504)
      }
    })
  })

  describe('客户端错误处理', () => {
    it('应该正确处理 400 错误请求', async () => {
      const badRequestError = {
        response: {
          status: 400,
          data: { message: 'Bad Request', errors: ['Invalid parameter'] }
        }
      }
      vi.mocked(axios.request).mockRejectedValueOnce(badRequestError)

      try {
        await axios.request({ url: '/api/articles' })
      } catch (error) {
        const err = error as { response: { status: number; data: { errors: string[] } } }
        expect(err.response.status).toBe(400)
        expect(err.response.data.errors).toContain('Invalid parameter')
      }
    })

    it('应该正确处理 401 未授权错误', async () => {
      const unauthorizedError = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' }
        }
      }
      vi.mocked(axios.request).mockRejectedValueOnce(unauthorizedError)

      try {
        await axios.request({ url: '/api/protected' })
      } catch (error) {
        const err = error as { response: { status: number } }
        expect(err.response.status).toBe(401)
      }
    })

    it('应该正确处理 403 禁止访问错误', async () => {
      const forbiddenError = {
        response: {
          status: 403,
          data: { message: 'Forbidden' }
        }
      }
      vi.mocked(axios.request).mockRejectedValueOnce(forbiddenError)

      try {
        await axios.request({ url: '/api/admin-only' })
      } catch (error) {
        const err = error as { response: { status: number } }
        expect(err.response.status).toBe(403)
      }
    })

    it('应该正确处理 404 资源不存在错误', async () => {
      const notFoundError = {
        response: {
          status: 404,
          data: { message: 'Resource not found' }
        }
      }
      vi.mocked(axios.request).mockRejectedValueOnce(notFoundError)

      try {
        await axios.request({ url: '/api/articles/99999' })
      } catch (error) {
        const err = error as { response: { status: number } }
        expect(err.response.status).toBe(404)
      }
    })

    it('应该正确处理 422 验证错误', async () => {
      const validationError = {
        response: {
          status: 422,
          data: {
            message: 'Validation failed',
            errors: {
              title: ['Title is required'],
              content: ['Content must be at least 10 characters']
            }
          }
        }
      }
      vi.mocked(axios.request).mockRejectedValueOnce(validationError)

      try {
        await axios.request({ url: '/api/articles', method: 'post', data: {} })
      } catch (error) {
        const err = error as { response: { status: number; data: { errors: Record<string, string[]> } } }
        expect(err.response.status).toBe(422)
        expect(err.response.data.errors.title).toContain('Title is required')
      }
    })

    it('应该正确处理 429 请求过多错误', async () => {
      const rateLimitError = {
        response: {
          status: 429,
          data: { message: 'Too Many Requests' },
          headers: { 'retry-after': '60' }
        }
      }
      vi.mocked(axios.request).mockRejectedValueOnce(rateLimitError)

      try {
        await axios.request({ url: '/api/articles' })
      } catch (error) {
        const err = error as { response: { status: number } }
        expect(err.response.status).toBe(429)
      }
    })
  })

  describe('网络错误处理', () => {
    it('应该正确处理网络断开错误', async () => {
      const networkError = new Error('Network Error')
      vi.mocked(axios.request).mockRejectedValueOnce(networkError)

      try {
        await axios.request({ url: '/api/articles' })
      } catch (error) {
        const err = error as Error
        expect(err.message).toBe('Network Error')
      }
    })

    it('应该正确处理 DNS 解析失败', async () => {
      const dnsError = new Error('getaddrinfo ENOTFOUND api.example.com')
      vi.mocked(axios.request).mockRejectedValueOnce(dnsError)

      try {
        await axios.request({ url: 'https://api.example.com/articles' })
      } catch (error) {
        const err = error as Error
        expect(err.message).toContain('ENOTFOUND')
      }
    })

    it('应该正确处理连接被拒绝', async () => {
      const connectionError = new Error('connect ECONNREFUSED 127.0.0.1:80')
      vi.mocked(axios.request).mockRejectedValueOnce(connectionError)

      try {
        await axios.request({ url: '/api/articles' })
      } catch (error) {
        const err = error as Error
        expect(err.message).toContain('ECONNREFUSED')
      }
    })
  })

  describe('重试机制测试', () => {
    it('应该在失败后自动重试', async () => {
      vi.mocked(axios.request)
        .mockRejectedValueOnce(new Error('Network Error'))
        .mockResolvedValueOnce({ data: { success: true } })

      const requestWithRetry = async (config: object, maxRetries = 3): Promise<unknown> => {
        let lastError: Error | null = null
        for (let i = 0; i < maxRetries; i++) {
          try {
            return await axios.request(config)
          } catch (error) {
            lastError = error as Error
            if (i === maxRetries - 1) throw lastError
          }
        }
        throw lastError
      }

      const result = await requestWithRetry({ url: '/api/articles' })
      expect(result).toEqual({ data: { success: true } })
      expect(axios.request).toHaveBeenCalledTimes(2)
    })

    it('应该在达到最大重试次数后放弃', async () => {
      vi.mocked(axios.request).mockRejectedValue(new Error('Network Error'))

      const requestWithRetry = async (config: object, maxRetries = 3): Promise<unknown> => {
        let lastError: Error | null = null
        for (let i = 0; i < maxRetries; i++) {
          try {
            return await axios.request(config)
          } catch (error) {
            lastError = error as Error
            if (i === maxRetries - 1) throw lastError
          }
        }
        throw lastError
      }

      await expect(requestWithRetry({ url: '/api/articles' }, 3)).rejects.toThrow('Network Error')
      expect(axios.request).toHaveBeenCalledTimes(3)
    })
  })

  describe('错误消息格式化测试', () => {
    it('应该正确格式化错误消息', () => {
      const formatErrorMessage = (error: unknown): string => {
        if (!error) return '未知错误'

        const err = error as {
          response?: { status?: number; data?: { message?: string } }
          message?: string
          code?: string
        }

        if (err.response) {
          const status = err.response.status
          const message = err.response.data?.message

          const statusMessages: Record<number, string> = {
            400: '请求参数错误',
            401: '未授权，请重新登录',
            403: '拒绝访问',
            404: '请求的资源不存在',
            500: '服务器内部错误',
            502: '网关错误',
            503: '服务不可用',
            504: '网关超时'
          }

          return message || statusMessages[status || 0] || `请求失败 (${status})`
        }

        if (err.code === 'ECONNABORTED') {
          return '请求超时，请稍后重试'
        }

        if (err.message === 'Network Error') {
          return '网络连接失败，请检查网络'
        }

        return err.message || '请求失败'
      }

      expect(formatErrorMessage({ response: { status: 404 } })).toBe('请求的资源不存在')
      expect(formatErrorMessage({ response: { status: 500 } })).toBe('服务器内部错误')
      expect(formatErrorMessage({ code: 'ECONNABORTED' })).toBe('请求超时，请稍后重试')
      expect(formatErrorMessage({ message: 'Network Error' })).toBe('网络连接失败，请检查网络')
      expect(formatErrorMessage(null)).toBe('未知错误')
    })
  })
})
