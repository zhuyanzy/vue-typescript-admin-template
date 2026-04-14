import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import ElementUI from 'element-ui'
import ErrorLog from '@/components/ErrorLog/index.vue'
import { ErrorLogModule } from '@/store/modules/error-log'

const localVue = createLocalVue()
localVue.use(ElementUI)

// Mock ErrorLogModule
jest.mock('@/store/modules/error-log', () => ({
  ErrorLogModule: {
    logs: []
  }
}))

describe('ErrorLog.vue', () => {
  let wrapper: Wrapper<ErrorLog & { [key: string]: any }>

  const mockErrorLogs = [
    {
      err: new Error('Test error 1'),
      vm: {},
      info: 'render function',
      url: 'http://localhost:9527/#/dashboard',
      time: new Date().toISOString()
    },
    {
      err: new Error('Test error 2'),
      vm: {},
      info: 'mounted hook',
      url: 'http://localhost:9527/#/table',
      time: new Date().toISOString()
    }
  ]

  const createWrapper = (options = {}) => {
    return mount(ErrorLog, {
      localVue,
      mocks: {
        $t: (key: string) => key
      },
      ...options
    })
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(ErrorLogModule as any).logs = []
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('Component Rendering', () => {
    it('should not render when no errors', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.errLog-container').exists()).toBe(false)
    })

    it('should render when errors exist', () => {
      ;(ErrorLogModule as any).logs = mockErrorLogs
      wrapper = createWrapper()
      expect(wrapper.find('.errLog-container').exists()).toBe(true)
    })

    it('should render badge with error count', () => {
      ;(ErrorLogModule as any).logs = mockErrorLogs
      wrapper = createWrapper()
      const badge = wrapper.find('.el-badge__content')
      expect(badge.exists()).toBe(true)
      expect(badge.text()).toBe('2')
    })
  })

  describe('Dialog', () => {
    it('should open dialog on click', async () => {
      ;(ErrorLogModule as any).logs = mockErrorLogs
      wrapper = createWrapper()

      expect(wrapper.vm.dialogTableVisible).toBe(false)

      await wrapper.find('.errLog-container').trigger('click')

      expect(wrapper.vm.dialogTableVisible).toBe(true)
    })

    it('should render error table in dialog', async () => {
      ;(ErrorLogModule as any).logs = mockErrorLogs
      wrapper = createWrapper()

      wrapper.vm.dialogTableVisible = true
      await wrapper.vm.$nextTick()

      const table = wrapper.find('.el-table')
      expect(table.exists()).toBe(true)
    })

    it('should display error messages in table', async () => {
      ;(ErrorLogModule as any).logs = mockErrorLogs
      wrapper = createWrapper()

      wrapper.vm.dialogTableVisible = true
      await wrapper.vm.$nextTick()

      const cell = wrapper.find('.el-table__body .cell')
      expect(cell.exists()).toBe(true)
    })
  })

  describe('Error Details', () => {
    it('should format error message correctly', () => {
      ;(ErrorLogModule as any).logs = mockErrorLogs
      wrapper = createWrapper()

      const formatted = wrapper.vm.formatError(mockErrorLogs[0])
      expect(formatted).toContain('Test error 1')
    })

    it('should format timestamp', () => {
      ;(ErrorLogModule as any).logs = mockErrorLogs
      wrapper = createWrapper()

      const time = mockErrorLogs[0].time
      const formatted = wrapper.vm.formatTime(time)
      expect(formatted).toBeDefined()
    })
  })

  describe('Clear Errors', () => {
    it('should clear all errors', async () => {
      ;(ErrorLogModule as any).logs = [...mockErrorLogs]
      ;(ErrorLogModule as any).ClearErrorLog = jest.fn()

      wrapper = createWrapper()

      wrapper.vm.clearAll()

      expect(ErrorLogModule.ClearErrorLog).toHaveBeenCalled()
    })

    it('should close dialog after clearing', async () => {
      ;(ErrorLogModule as any).logs = mockErrorLogs
      wrapper = createWrapper()

      wrapper.vm.dialogTableVisible = true
      wrapper.vm.clearAll()

      expect(wrapper.vm.dialogTableVisible).toBe(false)
    })
  })

  describe('Computed Properties', () => {
    it('should compute error logs from store', () => {
      ;(ErrorLogModule as any).logs = mockErrorLogs
      wrapper = createWrapper()

      expect(wrapper.vm.errorLogs).toEqual(mockErrorLogs)
      expect(wrapper.vm.errorLogs.length).toBe(2)
    })

    it('should return empty array when no logs', () => {
      wrapper = createWrapper()
      expect(wrapper.vm.errorLogs).toEqual([])
    })
  })

  describe('Error Types', () => {
    it('should handle different error types', () => {
      const mixedErrors = [
        {
          err: new TypeError('Type error'),
          vm: {},
          info: 'render',
          url: '/',
          time: new Date().toISOString()
        },
        {
          err: new ReferenceError('Reference error'),
          vm: {},
          info: 'mounted',
          url: '/',
          time: new Date().toISOString()
        }
      ]

      ;(ErrorLogModule as any).logs = mixedErrors
      wrapper = createWrapper()

      expect(wrapper.find('.errLog-container').exists()).toBe(true)
    })
  })
})
