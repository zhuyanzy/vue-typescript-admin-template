import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import Sticky from '@/components/Sticky/index.vue'

const localVue = createLocalVue()

describe('Sticky.vue', () => {
  let wrapper: Wrapper<Sticky & { [key: string]: any }>

  const createWrapper = (props = {}, options = {}) => {
    return mount(Sticky, {
      localVue,
      propsData: {
        stickyTop: 0,
        zIndex: 1,
        ...props
      },
      slots: {
        default: '<div class="sticky-content">Sticky Content</div>'
      },
      ...options
    })
  }

  // Mock window methods
  const mockScrollTo = (y: number) => {
    Object.defineProperty(window, 'pageYOffset', {
      writable: true,
      configurable: true,
      value: y
    })
    window.dispatchEvent(new Event('scroll'))
  }

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('Rendering', () => {
    it('should render sticky container', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.sticky-container').exists()).toBe(true)
    })

    it('should render slot content', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.sticky-content').exists()).toBe(true)
      expect(wrapper.text()).toContain('Sticky Content')
    })

    it('should render placeholder element', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.sticky-placeholder').exists()).toBe(true)
    })
  })

  describe('Props', () => {
    it('should accept stickyTop prop', () => {
      wrapper = createWrapper({ stickyTop: 100 })
      expect(wrapper.props('stickyTop')).toBe(100)
    })

    it('should default stickyTop to 0', () => {
      wrapper = createWrapper()
      expect(wrapper.props('stickyTop')).toBe(0)
    })

    it('should accept zIndex prop', () => {
      wrapper = createWrapper({ zIndex: 1000 })
      expect(wrapper.props('zIndex')).toBe(1000)
    })

    it('should default zIndex to 1', () => {
      wrapper = createWrapper()
      expect(wrapper.props('zIndex')).toBe(1)
    })

    it('should accept className prop', () => {
      wrapper = createWrapper({ className: 'custom-sticky' })
      expect(wrapper.props('className')).toBe('custom-sticky')
    })
  })

  describe('Sticky Behavior', () => {
    it('should not be sticky initially', () => {
      wrapper = createWrapper()
      expect(wrapper.vm.isSticky).toBe(false)
    })

    it('should become sticky when scrolled past threshold', async () => {
      wrapper = createWrapper({ stickyTop: 100 })
      
      // Mock element offset
      Object.defineProperty(wrapper.element, 'offsetTop', {
        writable: true,
        configurable: true,
        value: 200
      })

      mockScrollTo(150)
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.isSticky).toBe(true)
    })

    it('should not be sticky when above threshold', async () => {
      wrapper = createWrapper({ stickyTop: 100 })
      
      Object.defineProperty(wrapper.element, 'offsetTop', {
        writable: true,
        configurable: true,
        value: 200
      })

      mockScrollTo(50)
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.isSticky).toBe(false)
    })

    it('should apply sticky class when sticky', async () => {
      wrapper = createWrapper()
      
      wrapper.vm.isSticky = true
      await wrapper.vm.$nextTick()

      expect(wrapper.find('.sticky-container').classes()).toContain('sticky')
    })

    it('should apply custom className', async () => {
      wrapper = createWrapper({ className: 'custom-sticky' })
      
      wrapper.vm.isSticky = true
      await wrapper.vm.$nextTick()

      expect(wrapper.find('.sticky-container').classes()).toContain('custom-sticky')
    })
  })

  describe('Styles', () => {
    it('should apply correct sticky styles', async () => {
      wrapper = createWrapper({ stickyTop: 50, zIndex: 100 })
      
      wrapper.vm.isSticky = true
      wrapper.vm.width = '500px'
      await wrapper.vm.$nextTick()

      const container = wrapper.find('.sticky-container')
      expect(container.attributes('style')).toContain('top: 50px')
      expect(container.attributes('style')).toContain('z-index: 100')
      expect(container.attributes('style')).toContain('width: 500px')
    })

    it('should apply fixed position when sticky', async () => {
      wrapper = createWrapper()
      
      wrapper.vm.isSticky = true
      await wrapper.vm.$nextTick()

      const container = wrapper.find('.sticky-container')
      expect(container.attributes('style')).toContain('position: fixed')
    })

    it('should reset styles when not sticky', async () => {
      wrapper = createWrapper()
      
      wrapper.vm.isSticky = true
      await wrapper.vm.$nextTick()
      
      wrapper.vm.isSticky = false
      await wrapper.vm.$nextTick()

      const container = wrapper.find('.sticky-container')
      expect(container.attributes('style')).not.toContain('position: fixed')
    })
  })

  describe('Placeholder', () => {
    it('should show placeholder when sticky', async () => {
      wrapper = createWrapper()
      
      wrapper.vm.isSticky = true
      wrapper.vm.height = 100
      await wrapper.vm.$nextTick()

      const placeholder = wrapper.find('.sticky-placeholder')
      expect(placeholder.isVisible()).toBe(true)
      expect(placeholder.attributes('style')).toContain('height: 100px')
    })

    it('should hide placeholder when not sticky', async () => {
      wrapper = createWrapper()
      
      wrapper.vm.isSticky = false
      await wrapper.vm.$nextTick()

      const placeholder = wrapper.find('.sticky-placeholder')
      expect(placeholder.isVisible()).toBe(false)
    })
  })

  describe('Scroll Events', () => {
    it('should handle scroll events', async () => {
      wrapper = createWrapper()
      
      const handleScrollSpy = jest.spyOn(wrapper.vm, 'handleScroll')

      window.dispatchEvent(new Event('scroll'))
      await wrapper.vm.$nextTick()

      expect(handleScrollSpy).toHaveBeenCalled()
    })

    it('should update sticky state on scroll', async () => {
      wrapper = createWrapper({ stickyTop: 0 })
      
      Object.defineProperty(wrapper.element, 'offsetTop', {
        writable: true,
        configurable: true,
        value: 100
      })

      expect(wrapper.vm.isSticky).toBe(false)

      mockScrollTo(150)
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.isSticky).toBe(true)
    })

    it('should use requestAnimationFrame for performance', async () => {
      const rafSpy = jest.spyOn(window, 'requestAnimationFrame')
      
      wrapper = createWrapper()
      
      window.dispatchEvent(new Event('scroll'))
      await wrapper.vm.$nextTick()

      expect(rafSpy).toHaveBeenCalled()
    })
  })

  describe('Resize Events', () => {
    it('should handle resize events', async () => {
      wrapper = createWrapper()
      
      const handleResizeSpy = jest.spyOn(wrapper.vm, 'handleResize')

      window.dispatchEvent(new Event('resize'))
      await wrapper.vm.$nextTick()

      expect(handleResizeSpy).toHaveBeenCalled()
    })

    it('should update width on resize when sticky', async () => {
      wrapper = createWrapper()
      
      wrapper.vm.isSticky = true
      wrapper.vm.width = '100px'

      // Mock parent width
      Object.defineProperty(wrapper.element.parentElement, 'offsetWidth', {
        writable: true,
        configurable: true,
        value: 500
      })

      window.dispatchEvent(new Event('resize'))
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.width).toBe('500px')
    })
  })

  describe('Lifecycle', () => {
    it('should add event listeners on mount', () => {
      const addEventListenerSpy = jest.spyOn(window, 'addEventListener')
      
      wrapper = createWrapper()

      expect(addEventListenerSpy).toHaveBeenCalledWith('scroll', expect.any(Function))
      expect(addEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function))
    })

    it('should remove event listeners on destroy', () => {
      const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener')
      
      wrapper = createWrapper()
      wrapper.destroy()

      expect(removeEventListenerSpy).toHaveBeenCalledWith('scroll', expect.any(Function))
      expect(removeEventListenerSpy).toHaveBeenCalledWith('resize', expect.any(Function))
    })

    it('should record initial position on mount', () => {
      wrapper = createWrapper()
      
      expect(wrapper.vm.stickyTop).toBeDefined()
    })
  })

  describe('Methods', () => {
    it('should provide reset method', () => {
      wrapper = createWrapper()
      
      wrapper.vm.isSticky = true
      wrapper.vm.reset()

      expect(wrapper.vm.isSticky).toBe(false)
    })

    it('should provide sticky method', () => {
      wrapper = createWrapper()
      
      wrapper.vm.sticky()

      expect(wrapper.vm.isSticky).toBe(true)
    })
  })

  describe('Edge Cases', () => {
    it('should handle negative stickyTop', async () => {
      wrapper = createWrapper({ stickyTop: -50 })
      
      Object.defineProperty(wrapper.element, 'offsetTop', {
        writable: true,
        configurable: true,
        value: 100
      })

      mockScrollTo(200)
      await wrapper.vm.$nextTick()

      // Should still work with negative offset
      expect(wrapper.vm.isSticky).toBeDefined()
    })

    it('should handle very large zIndex', async () => {
      wrapper = createWrapper({ zIndex: 999999 })
      
      wrapper.vm.isSticky = true
      await wrapper.vm.$nextTick()

      const container = wrapper.find('.sticky-container')
      expect(container.attributes('style')).toContain('z-index: 999999')
    })

    it('should handle rapid scroll events', async () => {
      wrapper = createWrapper()
      
      const handleScrollSpy = jest.spyOn(wrapper.vm, 'handleScroll')

      // Simulate rapid scrolling
      for (let i = 0; i < 10; i++) {
        mockScrollTo(i * 10)
      }

      await wrapper.vm.$nextTick()

      // Should use RAF to throttle
      expect(handleScrollSpy).toHaveBeenCalled()
    })

    it('should handle missing parent element', () => {
      wrapper = createWrapper()
      
      // Simulate detached element
      Object.defineProperty(wrapper.vm.$el, 'parentElement', {
        value: null
      })

      // Should not throw
      expect(() => wrapper.vm.handleResize()).not.toThrow()
    })
  })
})
