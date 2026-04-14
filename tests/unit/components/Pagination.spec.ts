import { shallowMount, createLocalVue } from '@vue/test-utils'
import VueRouter from 'vue-router'
import Vuex from 'vuex'
import ElementUI from 'element-ui'
import Pagination from '@/components/Pagination/index.vue'
import * as scrollToUtils from '@/utils/scroll-to'

vi.mock('@/utils/scroll-to', () => ({
  scrollTo: vi.fn()
}))

const localVue = createLocalVue()
localVue.use(VueRouter)
localVue.use(Vuex)
localVue.use(ElementUI)

describe('Pagination Component', () => {
  const createWrapper = (props = {}) => {
    return shallowMount(Pagination, {
      localVue,
      propsData: {
        total: 100,
        ...props
      },
      mocks: {
        $t: (msg: string) => msg,
        $attrs: {}
      }
    })
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Props', () => {
    it('should accept total prop as required', () => {
      const wrapper = createWrapper({ total: 50 })
      expect(wrapper.props('total')).toBe(50)
    })

    it('should have default values for optional props', () => {
      const wrapper = createWrapper()
      expect(wrapper.props('page')).toBe(1)
      expect(wrapper.props('limit')).toBe(20)
      expect(wrapper.props('pageSizes')).toEqual([10, 20, 30, 50])
      expect(wrapper.props('layout')).toBe('total, sizes, prev, pager, next, jumper')
      expect(wrapper.props('background')).toBe(true)
      expect(wrapper.props('autoScroll')).toBe(true)
      expect(wrapper.props('hidden')).toBe(false)
    })

    it('should accept custom pageSizes', () => {
      const customSizes = [5, 15, 25, 50]
      const wrapper = createWrapper({ pageSizes: customSizes })
      expect(wrapper.props('pageSizes')).toEqual(customSizes)
    })

    it('should accept custom layout', () => {
      const customLayout = 'prev, pager, next'
      const wrapper = createWrapper({ layout: customLayout })
      expect(wrapper.props('layout')).toBe(customLayout)
    })
  })

  describe('Computed Properties', () => {
    describe('currentPage', () => {
      it('getter should return page prop', () => {
        const wrapper = createWrapper({ page: 3 })
        const vm = wrapper.vm as InstanceType<typeof Pagination>
        expect(vm.currentPage).toBe(3)
      })

      it('setter should emit update:page event', () => {
        const wrapper = createWrapper({ page: 1 })
        const vm = wrapper.vm as InstanceType<typeof Pagination>

        vm.currentPage = 5

        expect(wrapper.emitted('update:page')).toBeTruthy()
        expect(wrapper.emitted('update:page')![0]).toEqual([5])
      })
    })

    describe('pageSize', () => {
      it('getter should return limit prop', () => {
        const wrapper = createWrapper({ limit: 30 })
        const vm = wrapper.vm as InstanceType<typeof Pagination>
        expect(vm.pageSize).toBe(30)
      })

      it('setter should emit update:limit event', () => {
        const wrapper = createWrapper({ limit: 20 })
        const vm = wrapper.vm as InstanceType<typeof Pagination>

        vm.pageSize = 50

        expect(wrapper.emitted('update:limit')).toBeTruthy()
        expect(wrapper.emitted('update:limit')![0]).toEqual([50])
      })
    })
  })

  describe('Event Handlers', () => {
    describe('handleSizeChange', () => {
      it('should emit pagination event with correct parameters', () => {
        const wrapper = createWrapper({ page: 2, limit: 20 })
        const vm = wrapper.vm as InstanceType<typeof Pagination>

        vm.handleSizeChange(50)

        expect(wrapper.emitted('pagination')).toBeTruthy()
        expect(wrapper.emitted('pagination')![0]).toEqual([
          { page: 2, limit: 50 }
        ])
      })

      it('should scroll to top when autoScroll is true', () => {
        const wrapper = createWrapper({ autoScroll: true })
        const vm = wrapper.vm as InstanceType<typeof Pagination>

        vm.handleSizeChange(30)

        expect(scrollToUtils.scrollTo).toHaveBeenCalledWith(0, 800)
      })

      it('should not scroll when autoScroll is false', () => {
        const wrapper = createWrapper({ autoScroll: false })
        const vm = wrapper.vm as InstanceType<typeof Pagination>

        vm.handleSizeChange(30)

        expect(scrollToUtils.scrollTo).not.toHaveBeenCalled()
      })
    })

    describe('handleCurrentChange', () => {
      it('should emit pagination event with correct parameters', () => {
        const wrapper = createWrapper({ page: 1, limit: 20 })
        const vm = wrapper.vm as InstanceType<typeof Pagination>

        vm.handleCurrentChange(5)

        expect(wrapper.emitted('pagination')).toBeTruthy()
        expect(wrapper.emitted('pagination')![0]).toEqual([
          { page: 5, limit: 20 }
        ])
      })

      it('should scroll to top when autoScroll is true', () => {
        const wrapper = createWrapper({ autoScroll: true })
        const vm = wrapper.vm as InstanceType<typeof Pagination>

        vm.handleCurrentChange(3)

        expect(scrollToUtils.scrollTo).toHaveBeenCalledWith(0, 800)
      })

      it('should not scroll when autoScroll is false', () => {
        const wrapper = createWrapper({ autoScroll: false })
        const vm = wrapper.vm as InstanceType<typeof Pagination>

        vm.handleCurrentChange(3)

        expect(scrollToUtils.scrollTo).not.toHaveBeenCalled()
      })
    })
  })

  describe('CSS Classes', () => {
    it('should not have hidden class by default', () => {
      const wrapper = createWrapper()
      expect(wrapper.classes()).not.toContain('hidden')
    })

    it('should have hidden class when hidden prop is true', () => {
      const wrapper = createWrapper({ hidden: true })
      expect(wrapper.classes()).toContain('hidden')
    })

    it('should have pagination-container class', () => {
      const wrapper = createWrapper()
      expect(wrapper.classes()).toContain('pagination-container')
    })
  })
})
