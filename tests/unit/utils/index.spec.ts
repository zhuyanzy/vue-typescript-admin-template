import {
  parseTime,
  formatJson,
  hasClass,
  addClass,
  removeClass,
  toggleClass
} from '@/utils/index'

describe('Utils: index', () => {
  describe('parseTime', () => {
    it('should return null for undefined input', () => {
      expect(parseTime(undefined)).toBeNull()
      expect(parseTime(null)).toBeNull()
      expect(parseTime('')).toBeNull()
    })

    it('should parse Date object correctly', () => {
      const date = new Date(2024, 0, 15, 10, 30, 45)
      const result = parseTime(date)
      expect(result).toBe('2024-01-15 10:30:45')
    })

    it('should parse timestamp in milliseconds', () => {
      const timestamp = 1705307445000
      const result = parseTime(timestamp)
      expect(result).toContain('2024')
    })

    it('should parse timestamp in seconds', () => {
      const timestamp = 1705307445
      const result = parseTime(timestamp)
      expect(result).toBeTruthy()
    })

    it('should parse numeric string timestamp', () => {
      const timestamp = '1705307445000'
      const result = parseTime(timestamp)
      expect(result).toBeTruthy()
    })

    it('should parse date string with dashes', () => {
      const dateStr = '2024-01-15'
      const result = parseTime(dateStr)
      expect(result).toBeTruthy()
    })

    it('should use custom format', () => {
      const date = new Date(2024, 0, 15, 10, 30, 45)
      const result = parseTime(date, '{y}/{m}/{d} {h}-{i}')
      expect(result).toBe('2024/01/15 10-30')
    })

    it('should return weekday for {a} format', () => {
      const monday = new Date(2024, 0, 15)
      const result = parseTime(monday, '{a}')
      expect(['日', '一', '二', '三', '四', '五', '六']).toContain(result)
    })

    it('should pad single digit numbers with leading zero', () => {
      const date = new Date(2024, 0, 5, 3, 5, 5)
      const result = parseTime(date)
      expect(result).toBe('2024-01-05 03:05:05')
    })
  })

  describe('formatJson', () => {
    it('should format json data according to filter keys', () => {
      const filterKeys = ['id', 'title', 'timestamp']
      const jsonData = [
        { id: 1, title: 'Article 1', timestamp: 1705307445000 },
        { id: 2, title: 'Article 2', timestamp: 1705400000000 }
      ]

      const result = formatJson(filterKeys, jsonData)

      expect(result).toHaveLength(2)
      expect(result[0][0]).toBe(1)
      expect(result[0][1]).toBe('Article 1')
      expect(result[1][0]).toBe(2)
    })

    it('should handle empty data array', () => {
      const filterKeys = ['id', 'title']
      const jsonData: any[] = []

      const result = formatJson(filterKeys, jsonData)

      expect(result).toEqual([])
    })
  })

  describe('DOM Class Utilities', () => {
    let element: HTMLElement

    beforeEach(() => {
      element = document.createElement('div')
      element.className = 'foo bar'
    })

    describe('hasClass', () => {
      it('should return true when element has class', () => {
        expect(hasClass(element, 'foo')).toBe(true)
        expect(hasClass(element, 'bar')).toBe(true)
      })

      it('should return false when element does not have class', () => {
        expect(hasClass(element, 'baz')).toBe(false)
      })

      it('should match exact class name', () => {
        expect(hasClass(element, 'fo')).toBe(false)
      })
    })

    describe('addClass', () => {
      it('should add class to element', () => {
        addClass(element, 'baz')
        expect(element.className).toContain('baz')
      })

      it('should not duplicate existing class', () => {
        const originalLength = element.className.length
        addClass(element, 'foo')
        expect(element.className.length).toBe(originalLength)
      })
    })

    describe('removeClass', () => {
      it('should remove class from element', () => {
        removeClass(element, 'foo')
        expect(element.className).not.toContain('foo')
        expect(element.className).toContain('bar')
      })

      it('should do nothing when class does not exist', () => {
        const originalClassName = element.className
        removeClass(element, 'nonexistent')
        expect(element.className).toBe(originalClassName)
      })
    })

    describe('toggleClass', () => {
      it('should add class when not present', () => {
        toggleClass(element, 'baz')
        expect(element.className).toContain('baz')
      })

      it('should remove class when present', () => {
        toggleClass(element, 'foo')
        expect(element.className).not.toContain('foo')
      })

      it('should do nothing for empty class name', () => {
        const originalClassName = element.className
        toggleClass(element, '')
        expect(element.className).toBe(originalClassName)
      })

      it('should do nothing for null element', () => {
        expect(() => toggleClass(null as unknown as HTMLElement, 'foo')).not.toThrow()
      })
    })
  })
})
