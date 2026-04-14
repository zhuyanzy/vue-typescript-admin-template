import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import ElementUI from 'element-ui'
import JsonEditor from '@/components/JsonEditor/index.vue'

const localVue = createLocalVue()
localVue.use(ElementUI)

describe('JsonEditor.vue', () => {
  let wrapper: Wrapper<JsonEditor & { [key: string]: any }>

  const createWrapper = (props = {}, options = {}) => {
    return mount(JsonEditor, {
      localVue,
      propsData: {
        value: '',
        ...props
      },
      ...options
    })
  }

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('Rendering', () => {
    it('should render json editor container', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.json-editor').exists()).toBe(true)
    })

    it('should render textarea for json input', () => {
      wrapper = createWrapper()
      expect(wrapper.find('textarea').exists()).toBe(true)
    })

    it('should have correct css class', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.json-editor').classes()).toContain('json-editor')
    })
  })

  describe('Props', () => {
    it('should accept value prop', () => {
      const jsonValue = '{"name": "test"}'
      wrapper = createWrapper({ value: jsonValue })
      expect(wrapper.props('value')).toBe(jsonValue)
    })

    it('should display value in textarea', async () => {
      const jsonValue = '{"key": "value"}'
      wrapper = createWrapper({ value: jsonValue })
      await wrapper.vm.$nextTick()

      const textarea = wrapper.find('textarea')
      expect(textarea.element.value).toBe(jsonValue)
    })

    it('should handle empty value', () => {
      wrapper = createWrapper({ value: '' })
      expect(wrapper.props('value')).toBe('')
    })

    it('should react to value prop changes', async () => {
      wrapper = createWrapper({ value: '{"old": "value"}' })
      
      await wrapper.setProps({ value: '{"new": "value"}' })
      await wrapper.vm.$nextTick()

      const textarea = wrapper.find('textarea')
      expect(textarea.element.value).toBe('{"new": "value"}')
    })
  })

  describe('Input Handling', () => {
    it('should emit input event on value change', async () => {
      wrapper = createWrapper()

      const textarea = wrapper.find('textarea')
      await textarea.setValue('{"test": "value"}')

      expect(wrapper.emitted('input')).toBeTruthy()
      expect(wrapper.emitted('input')![0]).toEqual(['{"test": "value"}'])
    })

    it('should emit change event on blur', async () => {
      wrapper = createWrapper()

      const textarea = wrapper.find('textarea')
      await textarea.setValue('{"test": "value"}')
      await textarea.trigger('blur')

      expect(wrapper.emitted('change')).toBeTruthy()
    })

    it('should handle rapid input changes', async () => {
      wrapper = createWrapper()

      const textarea = wrapper.find('textarea')
      
      await textarea.setValue('{"a": 1}')
      await textarea.setValue('{"a": 1, "b": 2}')
      await textarea.setValue('{"a": 1, "b": 2, "c": 3}')

      expect(wrapper.emitted('input')!.length).toBe(3)
    })
  })

  describe('JSON Validation', () => {
    it('should validate correct JSON', async () => {
      wrapper = createWrapper()

      const validJson = '{"name": "test", "value": 123}'
      const textarea = wrapper.find('textarea')
      await textarea.setValue(validJson)

      expect(wrapper.vm.isValidJson).toBe(true)
    })

    it('should invalidate incorrect JSON', async () => {
      wrapper = createWrapper()

      const invalidJson = '{"name": "test", "value":}'
      const textarea = wrapper.find('textarea')
      await textarea.setValue(invalidJson)

      expect(wrapper.vm.isValidJson).toBe(false)
    })

    it('should show error state for invalid JSON', async () => {
      wrapper = createWrapper()

      const textarea = wrapper.find('textarea')
      await textarea.setValue('invalid json {')

      expect(wrapper.find('.json-editor').classes()).toContain('is-error')
    })

    it('should clear error state for valid JSON', async () => {
      wrapper = createWrapper()

      const textarea = wrapper.find('textarea')
      await textarea.setValue('invalid')
      expect(wrapper.find('.json-editor').classes()).toContain('is-error')

      await textarea.setValue('{"valid": true}')
      expect(wrapper.find('.json-editor').classes()).not.toContain('is-error')
    })
  })

  describe('JSON Formatting', () => {
    it('should format JSON on demand', async () => {
      wrapper = createWrapper({ value: '{"a":1,"b":2}' })

      wrapper.vm.formatJson()
      await wrapper.vm.$nextTick()

      const emitted = wrapper.emitted('input')
      expect(emitted).toBeTruthy()
      expect(emitted![0][0]).toContain('\n')
    })

    it('should minify JSON on demand', async () => {
      wrapper = createWrapper({ value: '{\n  "a": 1\n}' })

      wrapper.vm.minifyJson()
      await wrapper.vm.$nextTick()

      const emitted = wrapper.emitted('input')
      expect(emitted).toBeTruthy()
      expect(emitted![0][0]).not.toContain('\n')
    })

    it('should not format invalid JSON', async () => {
      wrapper = createWrapper({ value: 'invalid' })

      wrapper.vm.formatJson()

      expect(wrapper.emitted('input')).toBeFalsy()
    })
  })

  describe('Methods', () => {
    it('should provide getValue method', () => {
      wrapper = createWrapper({ value: '{"test": "value"}' })

      expect(wrapper.vm.getValue()).toBe('{"test": "value"}')
    })

    it('should provide setValue method', async () => {
      wrapper = createWrapper()

      wrapper.vm.setValue('{"new": "data"}')
      await wrapper.vm.$nextTick()

      expect(wrapper.find('textarea').element.value).toBe('{"new": "data"}')
    })

    it('should provide clear method', async () => {
      wrapper = createWrapper({ value: '{"test": "value"}' })

      wrapper.vm.clear()
      await wrapper.vm.$nextTick()

      expect(wrapper.find('textarea').element.value).toBe('')
      expect(wrapper.emitted('input')![0]).toEqual([''])
    })
  })

  describe('Event Handling', () => {
    it('should handle focus event', async () => {
      wrapper = createWrapper()

      const textarea = wrapper.find('textarea')
      await textarea.trigger('focus')

      expect(wrapper.emitted('focus')).toBeTruthy()
    })

    it('should handle blur event', async () => {
      wrapper = createWrapper()

      const textarea = wrapper.find('textarea')
      await textarea.trigger('blur')

      expect(wrapper.emitted('blur')).toBeTruthy()
    })
  })

  describe('Accessibility', () => {
    it('should have proper aria attributes', () => {
      wrapper = createWrapper()

      const textarea = wrapper.find('textarea')
      expect(textarea.attributes('aria-label')).toBe('JSON Editor')
    })

    it('should indicate invalid state', async () => {
      wrapper = createWrapper()

      const textarea = wrapper.find('textarea')
      await textarea.setValue('invalid')

      expect(textarea.attributes('aria-invalid')).toBe('true')
    })
  })

  describe('Edge Cases', () => {
    it('should handle very large JSON', async () => {
      const largeObject: Record<string, string> = {}
      for (let i = 0; i < 1000; i++) {
        largeObject[`key${i}`] = `value${i}`
      }
      const largeJson = JSON.stringify(largeObject)

      wrapper = createWrapper({ value: largeJson })
      await wrapper.vm.$nextTick()

      expect(wrapper.find('textarea').element.value).toBe(largeJson)
    })

    it('should handle special characters', async () => {
      const specialJson = '{"special": "<>&\'\\"\\n\\t"}'
      wrapper = createWrapper({ value: specialJson })
      await wrapper.vm.$nextTick()

      expect(wrapper.find('textarea').element.value).toBe(specialJson)
    })

    it('should handle unicode characters', async () => {
      const unicodeJson = '{"unicode": "你好世界 🌍 émojis"}'
      wrapper = createWrapper({ value: unicodeJson })
      await wrapper.vm.$nextTick()

      expect(wrapper.find('textarea').element.value).toBe(unicodeJson)
    })

    it('should handle null value', async () => {
      wrapper = createWrapper({ value: null as any })
      await wrapper.vm.$nextTick()

      expect(wrapper.find('textarea').element.value).toBe('')
    })
  })
})
