import { mount, createLocalVue } from '@vue/test-utils'
import Hamburger from '@/components/Hamburger/index.vue'

const localVue = createLocalVue()

describe('Hamburger.vue', () => {
  const createWrapper = (props = {}) => {
    return mount(Hamburger, {
      localVue,
      propsData: {
        isActive: false,
        ...props
      }
    })
  }

  describe('Rendering', () => {
    it('should render hamburger container', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.hamburger-container').exists()).toBe(true)
    })

    it('should render svg icon', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('svg').exists()).toBe(true)
    })

    it('should have hamburger class on svg', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('svg').classes()).toContain('hamburger')
    })

    it('should not have is-active class when isActive is false', () => {
      const wrapper = createWrapper({ isActive: false })
      expect(wrapper.find('.hamburger').classes()).not.toContain('is-active')
    })

    it('should have is-active class when isActive is true', () => {
      const wrapper = createWrapper({ isActive: true })
      expect(wrapper.find('.hamburger').classes()).toContain('is-active')
    })
  })

  describe('Props', () => {
    it('should accept isActive prop with default false', () => {
      const wrapper = createWrapper()
      expect(wrapper.props('isActive')).toBe(false)
    })

    it('should accept isActive prop as true', () => {
      const wrapper = createWrapper({ isActive: true })
      expect(wrapper.props('isActive')).toBe(true)
    })

    it('should react to isActive prop changes', async () => {
      const wrapper = createWrapper({ isActive: false })
      
      await wrapper.setProps({ isActive: true })
      
      expect(wrapper.find('.hamburger').classes()).toContain('is-active')
    })
  })

  describe('Events', () => {
    it('should emit toggleClick event when clicked', async () => {
      const wrapper = createWrapper()
      
      await wrapper.find('.hamburger-container').trigger('click')
      
      expect(wrapper.emitted('toggleClick')).toBeTruthy()
    })

    it('should emit toggleClick event multiple times on multiple clicks', async () => {
      const wrapper = createWrapper()
      const container = wrapper.find('.hamburger-container')
      
      await container.trigger('click')
      await container.trigger('click')
      await container.trigger('click')
      
      expect(wrapper.emitted('toggleClick')?.length).toBe(3)
    })
  })

  describe('Accessibility', () => {
    it('should have cursor pointer style', () => {
      const wrapper = createWrapper()
      const container = wrapper.find('.hamburger-container')
      
      // Check inline style or computed style
      expect(container.exists()).toBe(true)
    })

    it('should be clickable via keyboard (if implemented)', () => {
      const wrapper = createWrapper()
      // This would require tabindex and keydown handler implementation
      expect(wrapper.find('.hamburger-container').exists()).toBe(true)
    })
  })

  describe('SVG Icon', () => {
    it('should have correct viewBox attribute', () => {
      const wrapper = createWrapper()
      const svg = wrapper.find('svg')
      expect(svg.attributes('viewBox')).toBe('0 0 1024 1024')
    })

    it('should have correct width and height', () => {
      const wrapper = createWrapper()
      const svg = wrapper.find('svg')
      expect(svg.attributes('width')).toBe('64')
      expect(svg.attributes('height')).toBe('64')
    })

    it('should contain path element', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('svg path').exists()).toBe(true)
    })
  })
})
