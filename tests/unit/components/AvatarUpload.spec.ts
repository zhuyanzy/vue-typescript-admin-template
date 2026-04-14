import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import ElementUI from 'element-ui'
import AvatarUpload from '@/components/AvatarUpload/index.vue'

const localVue = createLocalVue()
localVue.use(ElementUI)

describe('AvatarUpload.vue', () => {
  let wrapper: Wrapper<AvatarUpload & { [key: string]: any }>

  const createWrapper = (props = {}, options = {}) => {
    return mount(AvatarUpload, {
      localVue,
      propsData: {
        image: '',
        ...props
      },
      stubs: {
        'el-upload': {
          template: '<div class="el-upload-mock"><slot /></div>',
          methods: {
            submit: jest.fn(),
            clearFiles: jest.fn()
          }
        }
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
    it('should render upload component', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.avatar-upload').exists()).toBe(true)
    })

    it('should show placeholder when no image', () => {
      wrapper = createWrapper({ image: '' })
      expect(wrapper.find('.avatar-upload-preview').exists()).toBe(false)
      expect(wrapper.find('.avatar-upload-icon').exists()).toBe(true)
    })

    it('should show image preview when image exists', () => {
      wrapper = createWrapper({ image: 'http://example.com/avatar.jpg' })
      expect(wrapper.find('.avatar-upload-preview').exists()).toBe(true)
    })

    it('should display correct image src', () => {
      const imageUrl = 'http://example.com/avatar.jpg'
      wrapper = createWrapper({ image: imageUrl })
      const img = wrapper.find('.avatar-upload-preview img')
      expect(img.attributes('src')).toBe(imageUrl)
    })
  })

  describe('Props', () => {
    it('should accept image prop', () => {
      const imageUrl = 'http://example.com/test.jpg'
      wrapper = createWrapper({ image: imageUrl })
      expect(wrapper.props('image')).toBe(imageUrl)
    })

    it('should handle empty image prop', () => {
      wrapper = createWrapper({ image: '' })
      expect(wrapper.props('image')).toBe('')
    })

    it('should react to image prop changes', async () => {
      wrapper = createWrapper({ image: '' })
      expect(wrapper.find('.avatar-upload-preview').exists()).toBe(false)

      await wrapper.setProps({ image: 'http://example.com/new.jpg' })
      expect(wrapper.find('.avatar-upload-preview').exists()).toBe(true)
    })
  })

  describe('File Upload', () => {
    it('should handle file change', async () => {
      wrapper = createWrapper()
      
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const event = { raw: file }

      wrapper.vm.handleChange(event)

      expect(wrapper.vm.tempUrl).toBeDefined()
    })

    it('should validate file type', () => {
      wrapper = createWrapper()

      const validFile = { type: 'image/jpeg' }
      const invalidFile = { type: 'text/plain' }

      expect(wrapper.vm.beforeAvatarUpload(validFile)).toBe(true)
      expect(wrapper.vm.beforeAvatarUpload(invalidFile)).toBe(false)
    })

    it('should validate file size', () => {
      wrapper = createWrapper()

      const smallFile = { type: 'image/jpeg', size: 1024 * 1024 } // 1MB
      const largeFile = { type: 'image/jpeg', size: 3 * 1024 * 1024 } // 3MB

      expect(wrapper.vm.beforeAvatarUpload(smallFile)).toBe(true)
      expect(wrapper.vm.beforeAvatarUpload(largeFile)).toBe(false)
    })

    it('should show error for invalid file type', () => {
      const messageSpy = jest.fn()
      wrapper = createWrapper({}, {
        mocks: {
          $message: messageSpy
        }
      })

      const invalidFile = { type: 'text/plain' }
      wrapper.vm.beforeAvatarUpload(invalidFile)

      expect(messageSpy).toHaveBeenCalledWith(expect.objectContaining({
        type: 'error'
      }))
    })

    it('should show error for file too large', () => {
      const messageSpy = jest.fn()
      wrapper = createWrapper({}, {
        mocks: {
          $message: messageSpy
        }
      })

      const largeFile = { type: 'image/jpeg', size: 5 * 1024 * 1024 }
      wrapper.vm.beforeAvatarUpload(largeFile)

      expect(messageSpy).toHaveBeenCalledWith(expect.objectContaining({
        type: 'error'
      }))
    })
  })

  describe('Image Preview', () => {
    it('should emit update:image on successful upload', async () => {
      wrapper = createWrapper()

      const response = { data: { url: 'http://example.com/uploaded.jpg' } }
      wrapper.vm.handleSuccess(response)

      expect(wrapper.emitted('update:image')).toBeTruthy()
      expect(wrapper.emitted('update:image')![0]).toEqual(['http://example.com/uploaded.jpg'])
    })

    it('should handle upload error', () => {
      const messageSpy = jest.fn()
      wrapper = createWrapper({}, {
        mocks: {
          $message: messageSpy
        }
      })

      const error = new Error('Upload failed')
      wrapper.vm.handleError(error)

      expect(messageSpy).toHaveBeenCalledWith(expect.objectContaining({
        type: 'error'
      }))
    })

    it('should show loading during upload', async () => {
      wrapper = createWrapper()

      expect(wrapper.vm.loading).toBe(false)

      wrapper.vm.handleProgress({ percent: 50 })
      expect(wrapper.vm.loading).toBe(true)

      wrapper.vm.handleSuccess({ data: { url: 'test.jpg' } })
      expect(wrapper.vm.loading).toBe(false)
    })
  })

  describe('Image Removal', () => {
    it('should remove image on click', async () => {
      wrapper = createWrapper({ image: 'http://example.com/avatar.jpg' })

      await wrapper.find('.avatar-upload-preview').trigger('click')

      expect(wrapper.emitted('update:image')).toBeTruthy()
      expect(wrapper.emitted('update:image')![0]).toEqual([''])
    })

    it('should confirm before removing', async () => {
      const confirmSpy = jest.fn().mockReturnValue(Promise.resolve(true))
      wrapper = createWrapper({ image: 'http://example.com/avatar.jpg' }, {
        mocks: {
          $confirm: confirmSpy
        }
      })

      await wrapper.find('.avatar-upload-preview').trigger('click')

      expect(confirmSpy).toHaveBeenCalled()
    })
  })

  describe('Drag and Drop', () => {
    it('should handle drag over', async () => {
      wrapper = createWrapper()

      await wrapper.find('.avatar-upload').trigger('dragover')

      expect(wrapper.vm.dragover).toBe(true)
    })

    it('should handle drag leave', async () => {
      wrapper = createWrapper()

      await wrapper.find('.avatar-upload').trigger('dragover')
      expect(wrapper.vm.dragover).toBe(true)

      await wrapper.find('.avatar-upload').trigger('dragleave')
      expect(wrapper.vm.dragover).toBe(false)
    })

    it('should handle drop event', async () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const dataTransfer = { files: [file] }

      await wrapper.find('.avatar-upload').trigger('drop', {
        dataTransfer
      })

      // Should process dropped file
      expect(wrapper.vm.tempUrl).toBeDefined()
    })
  })

  describe('URL Generation', () => {
    it('should create object URL for preview', () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      wrapper.vm.handleChange({ raw: file })

      expect(wrapper.vm.tempUrl).toContain('blob:')
    })

    it('should revoke object URL on destroy', () => {
      wrapper = createWrapper()

      const revokeSpy = jest.spyOn(URL, 'revokeObjectURL')
      wrapper.vm.tempUrl = 'blob:http://localhost/test'

      wrapper.destroy()

      expect(revokeSpy).toHaveBeenCalledWith('blob:http://localhost/test')
    })
  })
})
