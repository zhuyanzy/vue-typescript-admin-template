import { mount, createLocalVue } from '@vue/test-utils'
import ElementUI from 'element-ui'
import Pagination from '@/components/Pagination/index.vue'
import * as scrollTo from '@/utils/scroll-to'

const localVue = createLocalVue()
localVue.use(ElementUI)

// Mock scroll-to utility
jest.mock('@/utils/scroll-to', () => ({
  scrollTo: jest.fn()
}))

describe('Pagination.vue', () => {
  const defaultProps = {
    total: 100,
    page: 1,
    limit: 20
  }

  const createWrapper = (props = {}) => {
    return mount(Pagination, {
      localVue,
      propsData: {
        ...defaultProps,
        ...props
      }
    })
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render pagination container', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.pagination-container').exists()).toBe(true)
    })

    it('should render el-pagination component', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.el-pagination').exists()).toBe(true)
    })

    it('should be hidden when hidden prop is true', () => {
      const wrapper = createWrapper({ hidden: true })
      expect(wrapper.find('.pagination-container').classes()).toContain('hidden')
    })

    it('should be visible when hidden prop is false', () => {
      const wrapper = createWrapper({ hidden: false })
      expect(wrapper.find('.pagination-container').classes()).not.toContain('hidden')
    })
  })

  describe('Props', () => {
    it('should accept total prop', () => {
      const wrapper = createWrapper({ total: 200 })
      expect(wrapper.props('total')).toBe(200)
    })

    it('should accept page prop with default value 1', () => {
      const wrapper = createWrapper()
      expect(wrapper.props('page')).toBe(1)
    })

    it('should accept limit prop with default value 20', () => {
      const wrapper = createWrapper()
      expect(wrapper.props('limit')).toBe(20)
    })

    it('should accept pageSizes prop with default array', () => {
      const wrapper = createWrapper()
      expect(wrapper.props('pageSizes')).toEqual([10, 20, 30, 50])
    })

    it('should accept custom pageSizes', () => {
      const customPageSizes = [5, 10, 15]
      const wrapper = createWrapper({ pageSizes: customPageSizes })
      expect(wrapper.props('pageSizes')).toEqual(customPageSizes)
    })

    it('should accept layout prop with default value', () => {
      const wrapper = createWrapper()
      expect(wrapper.props('layout')).toBe('total, sizes, prev, pager, next, jumper')
    })

    it('should accept background prop with default true', () => {
      const wrapper = createWrapper()
      expect(wrapper.props('background')).toBe(true)
    })

    it('should accept autoScroll prop with default true', () => {
      const wrapper = createWrapper()
      expect(wrapper.props('autoScroll')).toBe(true)
    })
  })

  describe('Computed Properties', () => {
    it('currentPage getter should return page prop value', () => {
      const wrapper = createWrapper({ page: 5 })
      expect((wrapper.vm as any).currentPage).toBe(5)
    })

    it('currentPage setter should emit update:page event', () => {
      const wrapper = createWrapper()
      ;(wrapper.vm as any).currentPage = 3
      expect(wrapper.emitted('update:page')).toBeTruthy()
      expect(wrapper.emitted('update:page')![0]).toEqual([3])
    })

    it('pageSize getter should return limit prop value', () => {
      const wrapper = createWrapper({ limit: 50 })
      expect((wrapper.vm as any).pageSize).toBe(50)
    })

    it('pageSize setter should emit update:limit event', () => {
      const wrapper = createWrapper()
      ;(wrapper.vm as any).pageSize = 30
      expect(wrapper.emitted('update:limit')).toBeTruthy()
      expect(wrapper.emitted('update:limit')![0]).toEqual([30])
    })
  })

  describe('Events', () => {
    it('should emit pagination event on size change', () => {
      const wrapper = createWrapper({ page: 2, limit: 20 })
      
      wrapper.vm.handleSizeChange(50)

      expect(wrapper.emitted('pagination')).toBeTruthy()
      expect(wrapper.emitted('pagination')![0]).toEqual([{ page: 2, limit: 50 }])
    })

    it('should emit pagination event on current page change', () => {
      const wrapper = createWrapper({ page: 1, limit: 20 })
      
      wrapper.vm.handleCurrentChange(3)

      expect(wrapper.emitted('pagination')).toBeTruthy()
      expect(wrapper.emitted('pagination')![0]).toEqual([{ page: 3, limit: 20 }])
    })

    it('should emit update:page and pagination on current page change', () => {
      const wrapper = createWrapper()
      
      wrapper.vm.handleCurrentChange(2)

      expect(wrapper.emitted('update:page')).toBeTruthy()
      expect(wrapper.emitted('pagination')).toBeTruthy()
    })
  })

  describe('Auto Scroll', () => {
    it('should scroll to top when autoScroll is true and size changes', () => {
      const wrapper = createWrapper({ autoScroll: true })
      
      wrapper.vm.handleSizeChange(30)

      expect(scrollTo.scrollTo).toHaveBeenCalledWith(0, 800)
    })

    it('should scroll to top when autoScroll is true and page changes', () => {
      const wrapper = createWrapper({ autoScroll: true })
      
      wrapper.vm.handleCurrentChange(2)

      expect(scrollTo.scrollTo).toHaveBeenCalledWith(0, 800)
    })

    it('should not scroll when autoScroll is false and size changes', () => {
      const wrapper = createWrapper({ autoScroll: false })
      
      wrapper.vm.handleSizeChange(30)

      expect(scrollTo.scrollTo).not.toHaveBeenCalled()
    })

    it('should not scroll when autoScroll is false and page changes', () => {
      const wrapper = createWrapper({ autoScroll: false })
      
      wrapper.vm.handleCurrentChange(2)

      expect(scrollTo.scrollTo).not.toHaveBeenCalled()
    })
  })

  describe('Edge Cases', () => {
    it('should handle total of 0', () => {
      const wrapper = createWrapper({ total: 0 })
      expect(wrapper.props('total')).toBe(0)
    })

    it('should handle large total values', () => {
      const wrapper = createWrapper({ total: 1000000 })
      expect(wrapper.props('total')).toBe(1000000)
    })

    it('should handle page larger than total pages', () => {
      const wrapper = createWrapper({ total: 100, page: 100, limit: 20 })
      expect(wrapper.props('page')).toBe(100)
    })

    it('should pass through $attrs to el-pagination', () => {
      const wrapper = mount(Pagination, {
        localVue,
        propsData: defaultProps,
        attrs: {
          'pager-count': 5,
          'hide-on-single-page': true
        }
      })

      const pagination = wrapper.find('.el-pagination')
      expect(pagination.exists()).toBe(true)
    })
  })
})
