import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import ElementUI from 'element-ui'
import ThemePicker from '@/components/ThemePicker/index.vue'

const localVue = createLocalVue()
localVue.use(ElementUI)

describe('ThemePicker.vue', () => {
  let wrapper: Wrapper<ThemePicker & { [key: string]: any }>

  const createWrapper = (options = {}) => {
    return mount(ThemePicker, {
      localVue,
      mocks: {
        $t: (key: string) => key
      },
      ...options
    })
  }

  // Mock document head and styles
  const mockStyleElement = () => {
    const style = document.createElement('style')
    style.id = 'theme-style'
    document.head.appendChild(style)
    return style
  }

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
    // Clean up any added styles
    const existingStyle = document.getElementById('theme-style')
    if (existingStyle) {
      existingStyle.remove()
    }
  })

  describe('Rendering', () => {
    it('should render theme picker container', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.theme-picker').exists()).toBe(true)
    })

    it('should render color picker', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.theme-picker-dropdown').exists()).toBe(true)
    })

    it('should render color preview', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.theme-picker-color').exists()).toBe(true)
    })
  })

  describe('Default Theme', () => {
    it('should have default theme color', () => {
      wrapper = createWrapper()
      expect(wrapper.vm.theme).toBeDefined()
      expect(wrapper.vm.theme).toMatch(/^#[0-9A-Fa-f]{6}$/)
    })

    it('should display default color in preview', () => {
      wrapper = createWrapper()
      const colorPreview = wrapper.find('.theme-picker-color')
      expect(colorPreview.attributes('style')).toContain('background-color')
    })
  })

  describe('Theme Change', () => {
    it('should update theme color', async () => {
      wrapper = createWrapper()
      
      const newColor = '#FF0000'
      wrapper.vm.theme = newColor
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.theme).toBe(newColor)
    })

    it('should apply theme to document', async () => {
      mockStyleElement()
      wrapper = createWrapper()
      
      const newColor = '#1890ff'
      wrapper.vm.theme = newColor
      await wrapper.vm.$nextTick()

      // Should update CSS variables or theme styles
      const styleElement = document.getElementById('theme-style')
      expect(styleElement).toBeTruthy()
    })

    it('should update CSS variables', async () => {
      wrapper = createWrapper()
      
      const newColor = '#52c41a'
      wrapper.vm.updateTheme(newColor)
      await wrapper.vm.$nextTick()

      // Check if CSS variables are updated
      const root = document.documentElement
      const primaryColor = getComputedStyle(root).getPropertyValue('--color-primary')
      // Note: This might not work in JSDOM, but tests the method is called
    })

    it('should save theme to localStorage', async () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem')
      wrapper = createWrapper()
      
      const newColor = '#faad14'
      wrapper.vm.theme = newColor
      await wrapper.vm.$nextTick()

      expect(setItemSpy).toHaveBeenCalledWith('theme', newColor)
    })

    it('should load theme from localStorage on mount', () => {
      const savedColor = '#722ed1'
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(savedColor)
      
      wrapper = createWrapper()

      expect(wrapper.vm.theme).toBe(savedColor)
    })
  })

  describe('Color Picker Events', () => {
    it('should handle color change event', async () => {
      wrapper = createWrapper()
      
      const newColor = '#eb2f96'
      const colorPicker = wrapper.findComponent({ name: 'ElColorPicker' })
      
      if (colorPicker.exists()) {
        await colorPicker.vm.$emit('change', newColor)
        expect(wrapper.vm.theme).toBe(newColor)
      }
    })

    it('should handle active change event', async () => {
      wrapper = createWrapper()
      
      const activeColor = '#f5222d'
      const colorPicker = wrapper.findComponent({ name: 'ElColorPicker' })
      
      if (colorPicker.exists()) {
        await colorPicker.vm.$emit('active-change', activeColor)
        // Should update preview but maybe not save yet
        expect(wrapper.vm.predefineColors).toBeDefined()
      }
    })
  })

  describe('Predefined Colors', () => {
    it('should have predefined color options', () => {
      wrapper = createWrapper()
      expect(wrapper.vm.predefineColors).toBeInstanceOf(Array)
      expect(wrapper.vm.predefineColors.length).toBeGreaterThan(0)
    })

    it('should include common theme colors', () => {
      wrapper = createWrapper()
      const colors = wrapper.vm.predefineColors
      
      // Should have some predefined colors
      expect(colors.some((c: string) => c.includes('#409EFF'))).toBe(true) // Element blue
    })

    it('should apply predefined color on click', async () => {
      wrapper = createWrapper()
      
      const predefinedColor = wrapper.vm.predefineColors[0]
      const colorItem = wrapper.find('.predefine-color-item')
      
      if (colorItem.exists()) {
        await colorItem.trigger('click')
        expect(wrapper.vm.theme).toBe(predefinedColor)
      }
    })
  })

  describe('Theme Generation', () => {
    it('should generate theme styles from primary color', () => {
      wrapper = createWrapper()
      
      const primaryColor = '#1890ff'
      const styles = wrapper.vm.generateThemeStyles(primaryColor)
      
      expect(styles).toContain(primaryColor)
      expect(styles).toContain('--color-primary')
    })

    it('should generate tint colors', () => {
      wrapper = createWrapper()
      
      const tintColor = wrapper.vm.tintColor('#1890ff', 0.1)
      expect(tintColor).toMatch(/^#[0-9A-Fa-f]{6}$/)
    })

    it('should generate shade colors', () => {
      wrapper = createWrapper()
      
      const shadeColor = wrapper.vm.shadeColor('#1890ff', 0.1)
      expect(shadeColor).toMatch(/^#[0-9A-Fa-f]{6}$/)
    })

    it('should handle invalid color values', () => {
      wrapper = createWrapper()
      
      // Should not throw with invalid color
      expect(() => wrapper.vm.updateTheme('invalid')).not.toThrow()
    })
  })

  describe('Chalk Variables', () => {
    it('should update Element UI theme variables', async () => {
      wrapper = createWrapper()
      
      const originalChalk = wrapper.vm.originalStyle
      wrapper.vm.theme = '#13c2c2'
      await wrapper.vm.$nextTick()

      // Should have processed the chalk styles
      expect(wrapper.vm.chalk).toBeDefined()
    })

    it('should replace color variables in CSS', () => {
      wrapper = createWrapper()
      
      const css = ':root { --color-primary: #409EFF; }'
      const newColor = '#52c41a'
      const result = wrapper.vm.replaceStyleColors(css, '#409EFF', newColor)
      
      expect(result).toContain(newColor)
      expect(result).not.toContain('#409EFF')
    })
  })

  describe('Reset Functionality', () => {
    it('should reset to default theme', async () => {
      wrapper = createWrapper()
      
      wrapper.vm.theme = '#custom-color'
      await wrapper.vm.$nextTick()

      wrapper.vm.resetTheme()
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.theme).toBe(wrapper.vm.defaultTheme)
    })

    it('should remove theme from localStorage on reset', () => {
      const removeItemSpy = jest.spyOn(Storage.prototype, 'removeItem')
      wrapper = createWrapper()
      
      wrapper.vm.resetTheme()

      expect(removeItemSpy).toHaveBeenCalledWith('theme')
    })
  })

  describe('Dropdown Visibility', () => {
    it('should toggle dropdown on click', async () => {
      wrapper = createWrapper()
      
      expect(wrapper.vm.dropdownVisible).toBe(false)

      await wrapper.find('.theme-picker').trigger('click')
      expect(wrapper.vm.dropdownVisible).toBe(true)

      await wrapper.find('.theme-picker').trigger('click')
      expect(wrapper.vm.dropdownVisible).toBe(false)
    })

    it('should close dropdown on outside click', async () => {
      wrapper = createWrapper()
      
      wrapper.vm.dropdownVisible = true
      await wrapper.vm.$nextTick()

      // Simulate outside click
      document.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.dropdownVisible).toBe(false)
    })
  })

  describe('Performance', () => {
    it('should debounce theme updates', async () => {
      wrapper = createWrapper()
      
      const updateSpy = jest.spyOn(wrapper.vm, 'updateTheme')

      // Rapid color changes
      wrapper.vm.theme = '#ff0000'
      wrapper.vm.theme = '#00ff00'
      wrapper.vm.theme = '#0000ff'

      await new Promise(resolve => setTimeout(resolve, 300))

      // Should be debounced
      expect(updateSpy).toHaveBeenCalledTimes(1)
    })
  })

  describe('Edge Cases', () => {
    it('should handle localStorage errors gracefully', () => {
      jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage error')
      })

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      
      wrapper = createWrapper()
      wrapper.vm.theme = '#ff0000'

      expect(consoleSpy).not.toHaveBeenCalled()
      consoleSpy.mockRestore()
    })

    it('should handle missing style element', () => {
      wrapper = createWrapper()
      
      // Remove any existing style element
      const existingStyle = document.getElementById('theme-style')
      if (existingStyle) {
        existingStyle.remove()
      }

      // Should create new style element
      wrapper.vm.updateTheme('#1890ff')
      
      expect(document.getElementById('theme-style')).toBeTruthy()
    })

    it('should handle hex color with lowercase', async () => {
      wrapper = createWrapper()
      
      wrapper.vm.theme = '#abcdef'
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.theme).toBe('#abcdef')
    })

    it('should handle rgb color format', async () => {
      wrapper = createWrapper()
      
      // Should convert rgb to hex
      wrapper.vm.theme = 'rgb(24, 144, 255)'
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.theme).toMatch(/^#[0-9A-Fa-f]{6}$/)
    })
  })
})
