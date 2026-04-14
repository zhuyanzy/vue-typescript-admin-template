import { mount, createLocalVue } from '@vue/test-utils'
import SvgIcon from '@/components/SvgIcon/index.vue'

const localVue = createLocalVue()

describe('SvgIcon.vue', () => {
  const createWrapper = (props = {}) => {
    return mount(SvgIcon, {
      localVue,
      propsData: {
        iconClass: 'test-icon',
        ...props
      }
    })
  }

  describe('Rendering', () => {
    it('should render svg element', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('svg').exists()).toBe(true)
    })

    it('should have svg-icon class', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('svg').classes()).toContain('svg-icon')
    })

    it('should render use element with correct href', () => {
      const wrapper = createWrapper({ iconClass: 'user' })
      const use = wrapper.find('use')
      expect(use.exists()).toBe(true)
      expect(use.attributes('href')).toBe('#icon-user')
    })
  })

  describe('Props', () => {
    describe('iconClass', () => {
      it('should be required', () => {
        // @ts-expect-error - Testing prop validation
        const wrapper = mount(SvgIcon, { localVue })
        expect(wrapper.props('iconClass')).toBeUndefined()
      })

      it('should accept iconClass prop', () => {
        const wrapper = createWrapper({ iconClass: 'dashboard' })
        expect(wrapper.props('iconClass')).toBe('dashboard')
      })

      it('should generate correct href from iconClass', () => {
        const wrapper = createWrapper({ iconClass: 'my-icon' })
        const use = wrapper.find('use')
        expect(use.attributes('href')).toBe('#icon-my-icon')
      })
    })

    describe('className', () => {
      it('should have default empty className', () => {
        const wrapper = createWrapper()
        expect(wrapper.props('className')).toBe('')
      })

      it('should accept className prop', () => {
        const wrapper = createWrapper({ className: 'custom-class' })
        expect(wrapper.props('className')).toBe('custom-class')
      })

      it('should apply className to svg element', () => {
        const wrapper = createWrapper({ className: 'my-custom-class' })
        expect(wrapper.find('svg').classes()).toContain('my-custom-class')
      })

      it('should combine svg-icon with custom className', () => {
        const wrapper = createWrapper({ className: 'custom' })
        const classes = wrapper.find('svg').classes()
        expect(classes).toContain('svg-icon')
        expect(classes).toContain('custom')
      })
    })
  })

  describe('Computed Properties', () => {
    describe('iconName', () => {
      it('should return icon name with prefix', () => {
        const wrapper = createWrapper({ iconClass: 'test' })
        expect((wrapper.vm as any).iconName).toBe('#icon-test')
      })

      it('should handle iconClass with special characters', () => {
        const wrapper = createWrapper({ iconClass: 'my-test_icon' })
        expect((wrapper.vm as any).iconName).toBe('#icon-my-test_icon')
      })
    })

    describe('svgClass', () => {
      it('should return only svg-icon when no className', () => {
        const wrapper = createWrapper({ className: '' })
        expect((wrapper.vm as any).svgClass).toBe('svg-icon')
      })

      it('should combine svg-icon with className', () => {
        const wrapper = createWrapper({ className: 'extra-class' })
        expect((wrapper.vm as any).svgClass).toBe('svg-icon extra-class')
      })

      it('should handle className with spaces', () => {
        const wrapper = createWrapper({ className: 'class1 class2' })
        expect((wrapper.vm as any).svgClass).toBe('svg-icon class1 class2')
      })
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty iconClass', () => {
      const wrapper = createWrapper({ iconClass: '' })
      const use = wrapper.find('use')
      expect(use.attributes('href')).toBe('#icon-')
    })

    it('should handle long iconClass names', () => {
      const longName = 'very-long-icon-name-that-is-unusual'
      const wrapper = createWrapper({ iconClass: longName })
      expect((wrapper.vm as any).iconName).toBe(`#icon-${longName}`)
    })

    it('should handle className with multiple spaces', () => {
      const wrapper = createWrapper({ className: 'class1  class2   class3' })
      const svgClass = (wrapper.vm as any).svgClass
      expect(svgClass).toContain('class1')
      expect(svgClass).toContain('class2')
      expect(svgClass).toContain('class3')
    })
  })
})
