/**
 * Vitest Setup File
 * 
 * This file runs before each test file.
 * Configure global mocks and test environment here.
 */

import { config } from '@vue/test-utils'
import ElementUI from 'element-ui'
import VueRouter from 'vue-router'
import VueI18n from 'vue-i18n'
import { createLocalVue } from '@vue/test-utils'

// Create local Vue instance for global configuration
const localVue = createLocalVue()
localVue.use(ElementUI)
localVue.use(VueRouter)
localVue.use(VueI18n)

// Global mocks
config.mocks['$t'] = (key: string) => key
config.mocks['$tc'] = (key: string) => key
config.mocks['$i18n'] = {
  locale: 'zh',
  t: (key: string) => key
}

// Global stubs
config.stubs['svg-icon'] = {
  template: '<svg><use :href="`#icon-${iconClass}`" /></svg>',
  props: ['iconClass']
}

config.stubs['router-link'] = true
config.stubs['router-view'] = true

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
})

// Mock IntersectionObserver
class MockIntersectionObserver {
  observe = jest.fn()
  disconnect = jest.fn()
  unobserve = jest.fn()
}

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  value: MockIntersectionObserver
})

// Mock ResizeObserver
class MockResizeObserver {
  observe = jest.fn()
  disconnect = jest.fn()
  unobserve = jest.fn()
}

Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  value: MockResizeObserver
})

// Mock scrollTo
window.scrollTo = jest.fn()

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
})

// Mock sessionStorage
const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}
Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock
})

// Mock console methods in test environment
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}

// Cleanup after each test
afterEach(() => {
  jest.clearAllMocks()
})
