import {
  parseTime,
  formatJson,
  hasClass,
  addClass,
  removeClass,
  toggleClass
} from '@/utils/index'

describe('Utils:index', () => {
  describe('parseTime', () => {
    it('should return null for undefined input', () => {
      expect(parseTime(undefined)).toBeNull()
    })

    it('should return null for null input', () => {
      expect(parseTime(null)).toBeNull()
    })

    it('should return null for empty string', () => {
      expect(parseTime('')).toBeNull()
    })

    it('should parse Date object correctly', () => {
      const date = new Date(2024, 0, 15, 10, 30, 0) // Jan 15, 2024 10:30:00
      const result = parseTime(date)
      expect(result).toBe('2024-01-15 10:30:00')
    })

    it('should parse timestamp string correctly', () => {
      const timestamp = '1705312200000'
      const result = parseTime(timestamp)
      expect(result).toBe('2024-01-15 10:30:00')
    })

    it('should parse 10-digit timestamp (seconds) correctly', () => {
      const timestamp = 1705312200 // seconds
      const result = parseTime(timestamp)
      expect(result).toBe('2024-01-15 10:30:00')
    })

    it('should parse ISO date string correctly', () => {
      const dateStr = '2024-01-15 10:30:00'
      const result = parseTime(dateStr)
      expect(result).toBe('2024-01-15 10:30:00')
    })

    it('should handle custom format', () => {
      const date = new Date(2024, 0, 15, 10, 30, 0)
      const result = parseTime(date, '{y}/{m}/{d}')
      expect(result).toBe('2024/01/15')
    })

    it('should format with day of week (Chinese)', () => {
      const date = new Date(2024, 0, 15) // Monday
      const result = parseTime(date, '{a}')
      expect(result).toBe('一')
    })

    it('should handle Sunday correctly for day of week', () => {
      const date = new Date(2024, 0, 14) // Sunday
      const result = parseTime(date, '{a}')
      expect(result).toBe('日')
    })
  })

  describe('formatJson', () => {
    it('should format JSON data with filter keys', () => {
      const filterKeys = ['name', 'age']
      const jsonData = [
        { name: 'John', age: 30, city: 'NYC' },
        { name: 'Jane', age: 25, city: 'LA' }
      ]

      const result = formatJson(filterKeys, jsonData)

      expect(result).toEqual([
        ['John', 30],
        ['Jane', 25]
      ])
    })

    it('should handle timestamp key specially', () => {
      const filterKeys = ['name', 'timestamp']
      const jsonData = [
        { name: 'John', timestamp: new Date(2024, 0, 15) }
      ]

      const result = formatJson(filterKeys, jsonData)

      expect(result[0][0]).toBe('John')
      expect(result[0][1]).toBe('2024-01-15 00:00:00')
    })

    it('should handle empty array', () => {
      const filterKeys = ['name']
      const jsonData: any[] = []

      const result = formatJson(filterKeys, jsonData)

      expect(result).toEqual([])
    })
  })

  describe('hasClass', () => {
    it('should return true when element has class', () => {
      const element = document.createElement('div')
      element.className = 'test-class another-class'

      expect(hasClass(element, 'test-class')).toBe(true)
    })

    it('should return false when element does not have class', () => {
      const element = document.createElement('div')
      element.className = 'other-class'

      expect(hasClass(element, 'test-class')).toBe(false)
    })

    it('should handle empty className', () => {
      const element = document.createElement('div')

      expect(hasClass(element, 'test-class')).toBe(false)
    })
  })

  describe('addClass', () => {
    it('should add class to element', () => {
      const element = document.createElement('div')

      addClass(element, 'new-class')

      expect(element.className).toContain('new-class')
    })

    it('should not add duplicate class', () => {
      const element = document.createElement('div')
      element.className = 'existing-class'

      addClass(element, 'existing-class')

      const matches = element.className.match(/existing-class/g)
      expect(matches?.length).toBe(1)
    })
  })

  describe('removeClass', () => {
    it('should remove class from element', () => {
      const element = document.createElement('div')
      element.className = 'class-to-remove other-class'

      removeClass(element, 'class-to-remove')

      expect(element.className).not.toContain('class-to-remove')
      expect(element.className).toContain('other-class')
    })

    it('should handle removing non-existent class gracefully', () => {
      const element = document.createElement('div')
      element.className = 'other-class'

      removeClass(element, 'non-existent')

      expect(element.className).toBe('other-class')
    })
  })

  describe('toggleClass', () => {
    it('should add class when element does not have it', () => {
      const element = document.createElement('div')

      toggleClass(element, 'toggle-class')

      expect(element.className).toContain('toggle-class')
    })

    it('should remove class when element already has it', () => {
      const element = document.createElement('div')
      element.className = 'toggle-class'

      toggleClass(element, 'toggle-class')

      expect(element.className).not.toContain('toggle-class')
    })

    it('should handle null element gracefully', () => {
      expect(() => toggleClass(null as unknown as HTMLElement, 'class')).not.toThrow()
    })

    it('should handle empty className gracefully', () => {
      const element = document.createElement('div')

      expect(() => toggleClass(element, '')).not.toThrow()
    })
  })
})
