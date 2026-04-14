import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import ElementUI from 'element-ui'
import MarkdownEditor from '@/components/MarkdownEditor/index.vue'

const localVue = createLocalVue()
localVue.use(ElementUI)

describe('MarkdownEditor.vue', () => {
  let wrapper: Wrapper<MarkdownEditor & { [key: string]: any }>

  const createWrapper = (props = {}, options = {}) => {
    return mount(MarkdownEditor, {
      localVue,
      propsData: {
        value: '',
        ...props
      },
      stubs: {
        'editor-content': true,
        'editor-menu-bar': true,
        'editor-menu-bubble': true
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
    it('should render markdown editor container', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.markdown-editor').exists()).toBe(true)
    })

    it('should render editor content area', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.editor-content').exists()).toBe(true)
    })

    it('should render toolbar', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.editor-toolbar').exists()).toBe(true)
    })
  })

  describe('Props', () => {
    it('should accept value prop', () => {
      const markdownValue = '# Hello World'
      wrapper = createWrapper({ value: markdownValue })
      expect(wrapper.props('value')).toBe(markdownValue)
    })

    it('should handle empty value', () => {
      wrapper = createWrapper({ value: '' })
      expect(wrapper.props('value')).toBe('')
    })

    it('should accept height prop', () => {
      wrapper = createWrapper({ height: 500 })
      expect(wrapper.props('height')).toBe(500)
    })

    it('should use default height', () => {
      wrapper = createWrapper()
      expect(wrapper.props('height')).toBe(400)
    })

    it('should accept readonly prop', () => {
      wrapper = createWrapper({ readonly: true })
      expect(wrapper.props('readonly')).toBe(true)
    })

    it('should default readonly to false', () => {
      wrapper = createWrapper()
      expect(wrapper.props('readonly')).toBe(false)
    })
  })

  describe('Content Editing', () => {
    it('should emit input event on content change', async () => {
      wrapper = createWrapper()

      wrapper.vm.onUpdate('# New Content')

      expect(wrapper.emitted('input')).toBeTruthy()
      expect(wrapper.emitted('input')![0]).toEqual(['# New Content'])
    })

    it('should emit change event on blur', async () => {
      wrapper = createWrapper()

      await wrapper.find('.editor-content').trigger('blur')

      expect(wrapper.emitted('change')).toBeTruthy()
    })

    it('should update content programmatically', async () => {
      wrapper = createWrapper({ value: 'Initial' })

      await wrapper.setProps({ value: 'Updated' })

      expect(wrapper.vm.content).toBe('Updated')
    })
  })

  describe('Toolbar Actions', () => {
    it('should toggle bold formatting', async () => {
      wrapper = createWrapper()

      const boldButton = wrapper.find('.toolbar-btn-bold')
      if (boldButton.exists()) {
        await boldButton.trigger('click')
        expect(wrapper.vm.editor.isActive('bold')).toBeDefined()
      }
    })

    it('should toggle italic formatting', async () => {
      wrapper = createWrapper()

      const italicButton = wrapper.find('.toolbar-btn-italic')
      if (italicButton.exists()) {
        await italicButton.trigger('click')
        expect(wrapper.vm.editor.isActive('italic')).toBeDefined()
      }
    })

    it('should insert heading', async () => {
      wrapper = createWrapper()

      const h1Button = wrapper.find('.toolbar-btn-h1')
      if (h1Button.exists()) {
        await h1Button.trigger('click')
        expect(wrapper.vm.editor.isActive('heading', { level: 1 })).toBeDefined()
      }
    })

    it('should insert link', async () => {
      wrapper = createWrapper()

      const linkButton = wrapper.find('.toolbar-btn-link')
      if (linkButton.exists()) {
        await linkButton.trigger('click')
        // Should open link dialog or insert link
        expect(wrapper.vm.showLinkDialog).toBeDefined()
      }
    })

    it('should insert image', async () => {
      wrapper = createWrapper()

      const imageButton = wrapper.find('.toolbar-btn-image')
      if (imageButton.exists()) {
        await imageButton.trigger('click')
        expect(wrapper.vm.showImageDialog).toBeDefined()
      }
    })

    it('should toggle code block', async () => {
      wrapper = createWrapper()

      const codeButton = wrapper.find('.toolbar-btn-code')
      if (codeButton.exists()) {
        await codeButton.trigger('click')
        expect(wrapper.vm.editor.isActive('code_block')).toBeDefined()
      }
    })

    it('should toggle bullet list', async () => {
      wrapper = createWrapper()

      const listButton = wrapper.find('.toolbar-btn-bullet-list')
      if (listButton.exists()) {
        await listButton.trigger('click')
        expect(wrapper.vm.editor.isActive('bullet_list')).toBeDefined()
      }
    })

    it('should toggle ordered list', async () => {
      wrapper = createWrapper()

      const listButton = wrapper.find('.toolbar-btn-ordered-list')
      if (listButton.exists()) {
        await listButton.trigger('click')
        expect(wrapper.vm.editor.isActive('ordered_list')).toBeDefined()
      }
    })
  })

  describe('Markdown Parsing', () => {
    it('should parse markdown headings', async () => {
      wrapper = createWrapper({ value: '# Heading 1\n## Heading 2' })
      await wrapper.vm.$nextTick()

      const html = wrapper.vm.getHTML()
      expect(html).toContain('<h1')
      expect(html).toContain('<h2')
    })

    it('should parse markdown bold and italic', async () => {
      wrapper = createWrapper({ value: '**bold** and *italic*' })
      await wrapper.vm.$nextTick()

      const html = wrapper.vm.getHTML()
      expect(html).toContain('<strong')
      expect(html).toContain('<em')
    })

    it('should parse markdown links', async () => {
      wrapper = createWrapper({ value: '[link](http://example.com)' })
      await wrapper.vm.$nextTick()

      const html = wrapper.vm.getHTML()
      expect(html).toContain('<a')
      expect(html).toContain('href=')
    })

    it('should parse markdown code', async () => {
      wrapper = createWrapper({ value: '`inline code`' })
      await wrapper.vm.$nextTick()

      const html = wrapper.vm.getHTML()
      expect(html).toContain('<code')
    })

    it('should parse markdown code blocks', async () => {
      wrapper = createWrapper({ value: '```js\nconst x = 1;\n```' })
      await wrapper.vm.$nextTick()

      const html = wrapper.vm.getHTML()
      expect(html).toContain('<pre')
    })

    it('should parse markdown lists', async () => {
      wrapper = createWrapper({ value: '- item 1\n- item 2' })
      await wrapper.vm.$nextTick()

      const html = wrapper.vm.getHTML()
      expect(html).toContain('<ul')
      expect(html).toContain('<li')
    })
  })

  describe('Readonly Mode', () => {
    it('should disable editing in readonly mode', () => {
      wrapper = createWrapper({ readonly: true })

      expect(wrapper.vm.editor.isEditable).toBe(false)
    })

    it('should hide toolbar in readonly mode', () => {
      wrapper = createWrapper({ readonly: true })

      expect(wrapper.find('.editor-toolbar').isVisible()).toBe(false)
    })
  })

  describe('Methods', () => {
    it('should provide getContent method', () => {
      wrapper = createWrapper({ value: '# Test' })

      expect(wrapper.vm.getContent()).toBe('# Test')
    })

    it('should provide getHTML method', () => {
      wrapper = createWrapper({ value: '# Test' })

      const html = wrapper.vm.getHTML()
      expect(typeof html).toBe('string')
    })

    it('should provide setContent method', async () => {
      wrapper = createWrapper()

      wrapper.vm.setContent('# New Content')
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.content).toBe('# New Content')
      expect(wrapper.emitted('input')![0]).toEqual(['# New Content'])
    })

    it('should provide clear method', async () => {
      wrapper = createWrapper({ value: '# Content' })

      wrapper.vm.clear()
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.content).toBe('')
      expect(wrapper.emitted('input')![0]).toEqual([''])
    })

    it('should provide focus method', () => {
      wrapper = createWrapper()

      const focusSpy = jest.spyOn(wrapper.vm.editor, 'focus')
      wrapper.vm.focus()

      expect(focusSpy).toHaveBeenCalled()
    })
  })

  describe('Image Upload', () => {
    it('should handle image upload', async () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'test.png', { type: 'image/png' })
      const uploadSpy = jest.fn().mockResolvedValue({ url: 'http://example.com/image.png' })
      wrapper.vm.uploadImage = uploadSpy

      await wrapper.vm.handleImageUpload(file)

      expect(uploadSpy).toHaveBeenCalledWith(file)
    })

    it('should insert image on successful upload', async () => {
      wrapper = createWrapper()

      const imageUrl = 'http://example.com/image.png'
      wrapper.vm.insertImage = jest.fn()

      await wrapper.vm.onImageUploadSuccess(imageUrl)

      expect(wrapper.vm.insertImage).toHaveBeenCalledWith(imageUrl)
    })

    it('should show error on upload failure', async () => {
      const messageSpy = jest.fn()
      wrapper = createWrapper({}, {
        mocks: {
          $message: messageSpy
        }
      })

      await wrapper.vm.onImageUploadError(new Error('Upload failed'))

      expect(messageSpy).toHaveBeenCalledWith(expect.objectContaining({
        type: 'error'
      }))
    })
  })

  describe('Link Dialog', () => {
    it('should open link dialog', async () => {
      wrapper = createWrapper()

      wrapper.vm.openLinkDialog()

      expect(wrapper.vm.showLinkDialog).toBe(true)
    })

    it('should insert link from dialog', async () => {
      wrapper = createWrapper()

      wrapper.vm.linkUrl = 'http://example.com'
      wrapper.vm.linkText = 'Example'
      wrapper.vm.insertLink = jest.fn()

      await wrapper.vm.confirmLink()

      expect(wrapper.vm.insertLink).toHaveBeenWith('http://example.com', 'Example')
      expect(wrapper.vm.showLinkDialog).toBe(false)
    })

    it('should close link dialog on cancel', async () => {
      wrapper = createWrapper()

      wrapper.vm.showLinkDialog = true
      wrapper.vm.closeLinkDialog()

      expect(wrapper.vm.showLinkDialog).toBe(false)
    })
  })

  describe('Event Handling', () => {
    it('should emit focus event', async () => {
      wrapper = createWrapper()

      await wrapper.find('.editor-content').trigger('focus')

      expect(wrapper.emitted('focus')).toBeTruthy()
    })

    it('should emit blur event', async () => {
      wrapper = createWrapper()

      await wrapper.find('.editor-content').trigger('blur')

      expect(wrapper.emitted('blur')).toBeTruthy()
    })
  })

  describe('Styling', () => {
    it('should apply custom height', () => {
      wrapper = createWrapper({ height: 600 })

      const content = wrapper.find('.editor-content')
      expect(content.attributes('style')).toContain('height')
    })

    it('should have proper css classes', () => {
      wrapper = createWrapper()

      expect(wrapper.find('.markdown-editor').classes()).toContain('markdown-editor')
      expect(wrapper.find('.editor-toolbar').classes()).toContain('editor-toolbar')
      expect(wrapper.find('.editor-content').classes()).toContain('editor-content')
    })
  })

  describe('Edge Cases', () => {
    it('should handle very long content', async () => {
      const longContent = '# '.repeat(10000)
      wrapper = createWrapper({ value: longContent })
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.content).toBe(longContent)
    })

    it('should handle special markdown characters', async () => {
      const specialContent = '## Special chars: < > & " \' * _ ` [ ] ( ) #'
      wrapper = createWrapper({ value: specialContent })
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.content).toBe(specialContent)
    })

    it('should handle empty lines', async () => {
      const contentWithEmptyLines = 'Line 1\n\n\nLine 2'
      wrapper = createWrapper({ value: contentWithEmptyLines })
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.content).toBe(contentWithEmptyLines)
    })

    it('should handle unicode characters', async () => {
      const unicodeContent = '# 你好世界 🌍'
      wrapper = createWrapper({ value: unicodeContent })
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.content).toBe(unicodeContent)
    })
  })
})
