import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  parseTime,
  formatJson,
  hasClass,
  addClass,
  removeClass,
  toggleClass
} from '@/utils/index'

describe('index.ts - 工具函数单元测试', () => {
  describe('parseTime', () => {
    const testTimestamp = +new Date('2024-03-15 10:30:45')

    it('应该正确解析时间戳', () => {
      expect(parseTime(testTimestamp)).toBe('2024-03-15 10:30:45')
    })

    it('应该正确解析时间戳字符串', () => {
      expect(parseTime(testTimestamp.toString())).toBe('2024-03-15 10:30:45')
    })

    it('应该正确解析十位时间戳（秒级）', () => {
      const tenDigitTimestamp = Math.floor(testTimestamp / 1000).toString()
      expect(parseTime(tenDigitTimestamp)).toBe('2024-03-15 10:30:45')
    })

    it('应该正确解析 Date 对象', () => {
      expect(parseTime(new Date(testTimestamp))).toBe('2024-03-15 10:30:45')
    })

    it('应该支持自定义格式 - 年月日时分', () => {
      expect(parseTime(testTimestamp, '{y}-{m}-{d} {h}:{i}')).toBe('2024-03-15 10:30')
    })

    it('应该支持自定义格式 - 仅年月日', () => {
      expect(parseTime(testTimestamp, '{y}-{m}-{d}')).toBe('2024-03-15')
    })

    it('应该支持自定义格式 - 自定义分隔符', () => {
      expect(parseTime(testTimestamp, '{y}/{m}/{d} {h}-{i}')).toBe('2024/03/15 10-30')
    })

    it('应该正确返回星期几', () => {
      expect(parseTime(testTimestamp, '{a}')).toBe('五')
    })

    it('应该对空参数返回 null', () => {
      expect(parseTime()).toBeNull()
    })

    it('应该对 null 返回 null', () => {
      expect(parseTime(null)).toBeNull()
    })

    it('应该对 undefined 返回 null', () => {
      expect(parseTime(undefined)).toBeNull()
    })

    it('应该正确处理 Safari 日期格式（替换 - 为 /）', () => {
      expect(parseTime('2024-03-15 10:30:45')).toBe('2024-03-15 10:30:45')
    })

    it('应该正确补零', () => {
      const singleDigitTime = +new Date('2024-01-05 08:05:03')
      expect(parseTime(singleDigitTime)).toBe('2024-01-05 08:05:03')
    })
  })

  describe('formatJson', () => {
    it('应该正确格式化 JSON 数据', () => {
      const filterKeys = ['name', 'age']
      const jsonData = [
        { name: 'Alice', age: 25, city: 'Beijing' },
        { name: 'Bob', age: 30, city: 'Shanghai' }
      ]
      const result = formatJson(filterKeys, jsonData)
      expect(result).toEqual([
        ['Alice', 25],
        ['Bob', 30]
      ])
    })

    it('应该正确处理 timestamp 字段（转换为日期字符串）', () => {
      const filterKeys = ['name', 'timestamp']
      const testTimestamp = +new Date('2024-03-15 10:30:45')
      const jsonData = [
        { name: 'Test', timestamp: testTimestamp }
      ]
      const result = formatJson(filterKeys, jsonData)
      expect(result[0][0]).toBe('Test')
      expect(result[0][1]).toBe('2024-03-15 10:30:45')
    })

    it('应该处理空数组', () => {
      const filterKeys = ['name', 'age']
      const jsonData: Array<Record<string, unknown>> = []
      const result = formatJson(filterKeys, jsonData)
      expect(result).toEqual([])
    })

    it('应该处理不存在的键', () => {
      const filterKeys = ['name', 'nonexistent']
      const jsonData = [{ name: 'Alice', age: 25 }]
      const result = formatJson(filterKeys, jsonData)
      expect(result).toEqual([['Alice', undefined]])
    })
  })

  describe('hasClass', () => {
    let testElement: HTMLElement

    beforeEach(() => {
      testElement = document.createElement('div')
    })

    it('应该对存在的 class 返回 true', () => {
      testElement.className = 'test-class another-class'
      expect(hasClass(testElement, 'test-class')).toBe(true)
      expect(hasClass(testElement, 'another-class')).toBe(true)
    })

    it('应该对不存在的 class 返回 false', () => {
      testElement.className = 'test-class'
      expect(hasClass(testElement, 'nonexistent')).toBe(false)
    })

    it('应该正确处理空 className', () => {
      testElement.className = ''
      expect(hasClass(testElement, 'any-class')).toBe(false)
    })

    it('应该正确处理 class 在开头的情况', () => {
      testElement.className = 'first-class second-class'
      expect(hasClass(testElement, 'first-class')).toBe(true)
    })

    it('应该正确处理 class 在末尾的情况', () => {
      testElement.className = 'first-class second-class'
      expect(hasClass(testElement, 'second-class')).toBe(true)
    })

    it('应该正确处理单个 class', () => {
      testElement.className = 'single-class'
      expect(hasClass(testElement, 'single-class')).toBe(true)
    })

    it('应该不匹配部分 class 名称', () => {
      testElement.className = 'my-class-name'
      expect(hasClass(testElement, 'class')).toBe(false)
    })
  })

  describe('addClass', () => {
    let testElement: HTMLElement

    beforeEach(() => {
      testElement = document.createElement('div')
    })

    it('应该添加新的 class', () => {
      testElement.className = ''
      addClass(testElement, 'new-class')
      expect(testElement.className).toContain('new-class')
    })

    it('不应该重复添加已存在的 class', () => {
      testElement.className = 'existing-class'
      addClass(testElement, 'existing-class')
      const classCount = testElement.className.split('existing-class').length
      expect(classCount).toBe(2)
    })

    it('应该在现有 class 后追加新 class', () => {
      testElement.className = 'first-class'
      addClass(testElement, 'second-class')
      expect(testElement.className).toBe('first-class second-class')
    })

    it('应该处理多个 class 添加', () => {
      testElement.className = ''
      addClass(testElement, 'class-one')
      addClass(testElement, 'class-two')
      expect(testElement.className).toContain('class-one')
      expect(testElement.className).toContain('class-two')
    })
  })

  describe('removeClass', () => {
    let testElement: HTMLElement

    beforeEach(() => {
      testElement = document.createElement('div')
    })

    it('应该移除指定的 class', () => {
      testElement.className = 'remove-me keep-me'
      removeClass(testElement, 'remove-me')
      expect(testElement.className).toBe(' keep-me')
    })

    it('应该对不存在的 class 不做任何操作', () => {
      testElement.className = 'existing-class'
      removeClass(testElement, 'nonexistent')
      expect(testElement.className).toBe('existing-class')
    })

    it('应该正确处理空 className', () => {
      testElement.className = ''
      removeClass(testElement, 'any-class')
      expect(testElement.className).toBe('')
    })

    it('应该正确移除单个 class', () => {
      testElement.className = 'only-class'
      removeClass(testElement, 'only-class')
      expect(testElement.className).toBe('')
    })

    it('应该正确移除开头的 class', () => {
      testElement.className = 'first-class second-class'
      removeClass(testElement, 'first-class')
      expect(testElement.className).toBe(' second-class')
    })

    it('应该正确移除末尾的 class', () => {
      testElement.className = 'first-class second-class'
      removeClass(testElement, 'second-class')
      expect(testElement.className).toBe('first-class ')
    })
  })

  describe('toggleClass', () => {
    let testElement: HTMLElement

    beforeEach(() => {
      testElement = document.createElement('div')
    })

    it('应该添加不存在的 class', () => {
      testElement.className = ''
      toggleClass(testElement, 'toggle-class')
      expect(testElement.className).toContain('toggle-class')
    })

    it('应该移除已存在的 class', () => {
      testElement.className = 'toggle-class'
      toggleClass(testElement, 'toggle-class')
      expect(testElement.className).not.toContain('toggle-class')
    })

    it('应该对空元素或空 class 名不做任何操作', () => {
      toggleClass(null as unknown as HTMLElement, 'any-class')
      toggleClass(testElement, '')
      expect(testElement.className).toBe('')
    })

    it('应该正确切换多次', () => {
      testElement.className = ''
      toggleClass(testElement, 'toggle-class')
      expect(testElement.className).toContain('toggle-class')
      toggleClass(testElement, 'toggle-class')
      expect(testElement.className).not.toContain('toggle-class')
      toggleClass(testElement, 'toggle-class')
      expect(testElement.className).toContain('toggle-class')
    })
  })
})
