import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import ElementUI from 'element-ui'
import Dropzone from '@/components/Dropzone/index.vue'

const localVue = createLocalVue()
localVue.use(ElementUI)

describe('Dropzone.vue', () => {
  let wrapper: Wrapper<Dropzone & { [key: string]: any }>

  const createWrapper = (props = {}, options = {}) => {
    return mount(Dropzone, {
      localVue,
      propsData: {
        id: 'my-dropzone',
        url: '/upload',
        ...props
      },
      stubs: {
        'el-upload': {
          template: '<div class="el-upload-mock"><slot /></div>',
          methods: {
            submit: jest.fn(),
            clearFiles: jest.fn(),
            abort: jest.fn()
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
    it('should render dropzone container', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.dropzone').exists()).toBe(true)
    })

    it('should render with correct id', () => {
      wrapper = createWrapper({ id: 'custom-id' })
      expect(wrapper.find('#custom-id').exists()).toBe(true)
    })

    it('should render upload area', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.dropzone-area').exists()).toBe(true)
    })

    it('should render upload icon', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.dropzone-icon').exists()).toBe(true)
    })

    it('should render hint text', () => {
      wrapper = createWrapper()
      expect(wrapper.find('.dropzone-text').exists()).toBe(true)
    })
  })

  describe('Props', () => {
    it('should accept id prop', () => {
      wrapper = createWrapper({ id: 'test-id' })
      expect(wrapper.props('id')).toBe('test-id')
    })

    it('should accept url prop', () => {
      wrapper = createWrapper({ url: '/api/upload' })
      expect(wrapper.props('url')).toBe('/api/upload')
    })

    it('should accept accept prop', () => {
      wrapper = createWrapper({ accept: 'image/*' })
      expect(wrapper.props('accept')).toBe('image/*')
    })

    it('should default accept to all files', () => {
      wrapper = createWrapper()
      expect(wrapper.props('accept')).toBe('*')
    })

    it('should accept maxFiles prop', () => {
      wrapper = createWrapper({ maxFiles: 5 })
      expect(wrapper.props('maxFiles')).toBe(5)
    })

    it('should default maxFiles to null', () => {
      wrapper = createWrapper()
      expect(wrapper.props('maxFiles')).toBeNull()
    })

    it('should accept maxFileSize prop', () => {
      wrapper = createWrapper({ maxFileSize: 10485760 })
      expect(wrapper.props('maxFileSize')).toBe(10485760)
    })

    it('should default maxFileSize to 10MB', () => {
      wrapper = createWrapper()
      expect(wrapper.props('maxFileSize')).toBe(10485760)
    })

    it('should accept multiple prop', () => {
      wrapper = createWrapper({ multiple: false })
      expect(wrapper.props('multiple')).toBe(false)
    })

    it('should default multiple to true', () => {
      wrapper = createWrapper()
      expect(wrapper.props('multiple')).toBe(true)
    })

    it('should accept headers prop', () => {
      const headers = { Authorization: 'Bearer token' }
      wrapper = createWrapper({ headers })
      expect(wrapper.props('headers')).toEqual(headers)
    })

    it('should accept data prop', () => {
      const data = { folder: 'uploads' }
      wrapper = createWrapper({ data })
      expect(wrapper.props('data')).toEqual(data)
    })
  })

  describe('File Upload', () => {
    it('should handle file selection', async () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const event = { raw: file }

      wrapper.vm.handleChange(event)

      expect(wrapper.vm.fileList).toContain(file)
    })

    it('should validate file type', () => {
      wrapper = createWrapper({ accept: 'image/*' })

      const validFile = { type: 'image/jpeg' }
      const invalidFile = { type: 'text/plain' }

      expect(wrapper.vm.beforeUpload(validFile)).toBe(true)
      expect(wrapper.vm.beforeUpload(invalidFile)).toBe(false)
    })

    it('should validate file size', () => {
      wrapper = createWrapper({ maxFileSize: 1024 * 1024 }) // 1MB

      const smallFile = { type: 'image/jpeg', size: 1024 * 512 } // 512KB
      const largeFile = { type: 'image/jpeg', size: 1024 * 1024 * 2 } // 2MB

      expect(wrapper.vm.beforeUpload(smallFile)).toBe(true)
      expect(wrapper.vm.beforeUpload(largeFile)).toBe(false)
    })

    it('should validate max files count', () => {
      wrapper = createWrapper({ maxFiles: 2 })

      const file1 = new File(['test1'], 'test1.jpg', { type: 'image/jpeg' })
      const file2 = new File(['test2'], 'test2.jpg', { type: 'image/jpeg' })
      const file3 = new File(['test3'], 'test3.jpg', { type: 'image/jpeg' })

      wrapper.vm.fileList = [file1, file2]

      expect(wrapper.vm.beforeUpload(file3)).toBe(false)
    })

    it('should show error for invalid file type', () => {
      const messageSpy = jest.fn()
      wrapper = createWrapper({ accept: 'image/*' }, {
        mocks: {
          $message: messageSpy
        }
      })

      const invalidFile = { type: 'text/plain', name: 'test.txt' }
      wrapper.vm.beforeUpload(invalidFile)

      expect(messageSpy).toHaveBeenCalledWith(expect.objectContaining({
        type: 'error',
        message: expect.stringContaining('test.txt')
      }))
    })

    it('should show error for file too large', () => {
      const messageSpy = jest.fn()
      wrapper = createWrapper({ maxFileSize: 1024 }, {
        mocks: {
          $message: messageSpy
        }
      })

      const largeFile = { type: 'image/jpeg', size: 1024 * 1024, name: 'large.jpg' }
      wrapper.vm.beforeUpload(largeFile)

      expect(messageSpy).toHaveBeenCalledWith(expect.objectContaining({
        type: 'error'
      }))
    })

    it('should show error for too many files', () => {
      const messageSpy = jest.fn()
      wrapper = createWrapper({ maxFiles: 1 }, {
        mocks: {
          $message: messageSpy
        }
      })

      wrapper.vm.fileList = [new File(['test'], 'test.jpg', { type: 'image/jpeg' })]

      const newFile = { type: 'image/jpeg', name: 'new.jpg' }
      wrapper.vm.beforeUpload(newFile)

      expect(messageSpy).toHaveBeenCalledWith(expect.objectContaining({
        type: 'error'
      }))
    })
  })

  describe('Upload Events', () => {
    it('should emit success event on successful upload', () => {
      wrapper = createWrapper()

      const response = { url: 'http://example.com/uploaded.jpg' }
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })

      wrapper.vm.handleSuccess(response, file)

      expect(wrapper.emitted('success')).toBeTruthy()
      expect(wrapper.emitted('success')![0]).toEqual([response, file])
    })

    it('should emit error event on upload failure', () => {
      wrapper = createWrapper()

      const error = new Error('Upload failed')
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })

      wrapper.vm.handleError(error, file)

      expect(wrapper.emitted('error')).toBeTruthy()
      expect(wrapper.emitted('error')![0]).toEqual([error, file])
    })

    it('should emit progress event during upload', () => {
      wrapper = createWrapper()

      const event = { percent: 50 }
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })

      wrapper.vm.handleProgress(event, file)

      expect(wrapper.emitted('progress')).toBeTruthy()
      expect(wrapper.emitted('progress')![0]).toEqual([event, file])
    })

    it('should emit remove event on file removal', () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      wrapper.vm.fileList = [file]

      wrapper.vm.handleRemove(file)

      expect(wrapper.emitted('remove')).toBeTruthy()
      expect(wrapper.emitted('remove')![0]).toEqual([file])
    })

    it('should emit change event on file list change', () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      wrapper.vm.handleChange({ raw: file })

      expect(wrapper.emitted('change')).toBeTruthy()
    })
  })

  describe('Drag and Drop', () => {
    it('should handle drag enter', async () => {
      wrapper = createWrapper()

      await wrapper.find('.dropzone-area').trigger('dragenter')

      expect(wrapper.vm.dragover).toBe(true)
    })

    it('should handle drag leave', async () => {
      wrapper = createWrapper()

      await wrapper.find('.dropzone-area').trigger('dragenter')
      expect(wrapper.vm.dragover).toBe(true)

      await wrapper.find('.dropzone-area').trigger('dragleave')
      expect(wrapper.vm.dragover).toBe(false)
    })

    it('should handle drop event', async () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const dataTransfer = { files: [file] }

      await wrapper.find('.dropzone-area').trigger('drop', {
        dataTransfer
      })

      expect(wrapper.vm.dragover).toBe(false)
    })

    it('should apply dragover class during drag', async () => {
      wrapper = createWrapper()

      expect(wrapper.find('.dropzone-area').classes()).not.toContain('is-dragover')

      await wrapper.find('.dropzone-area').trigger('dragenter')

      expect(wrapper.find('.dropzone-area').classes()).toContain('is-dragover')
    })
  })

  describe('File List Management', () => {
    it('should add file to list on selection', () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      wrapper.vm.handleChange({ raw: file })

      expect(wrapper.vm.fileList).toHaveLength(1)
      expect(wrapper.vm.fileList[0]).toBe(file)
    })

    it('should remove file from list', () => {
      wrapper = createWrapper()

      const file1 = new File(['test1'], 'test1.jpg', { type: 'image/jpeg' })
      const file2 = new File(['test2'], 'test2.jpg', { type: 'image/jpeg' })
      wrapper.vm.fileList = [file1, file2]

      wrapper.vm.handleRemove(file1)

      expect(wrapper.vm.fileList).toHaveLength(1)
      expect(wrapper.vm.fileList[0]).toBe(file2)
    })

    it('should clear all files', () => {
      wrapper = createWrapper()

      wrapper.vm.fileList = [
        new File(['test1'], 'test1.jpg', { type: 'image/jpeg' }),
        new File(['test2'], 'test2.jpg', { type: 'image/jpeg' })
      ]

      wrapper.vm.clearFiles()

      expect(wrapper.vm.fileList).toHaveLength(0)
    })

    it('should get file list', () => {
      wrapper = createWrapper()

      const files = [
        new File(['test1'], 'test1.jpg', { type: 'image/jpeg' })
      ]
      wrapper.vm.fileList = files

      expect(wrapper.vm.getFiles()).toEqual(files)
    })
  })

  describe('Manual Upload', () => {
    it('should support manual upload trigger', () => {
      wrapper = createWrapper({ autoUpload: false })

      const submitSpy = jest.spyOn(wrapper.vm.$refs.upload, 'submit')

      wrapper.vm.submit()

      expect(submitSpy).toHaveBeenCalled()
    })

    it('should abort upload', () => {
      wrapper = createWrapper()

      const abortSpy = jest.spyOn(wrapper.vm.$refs.upload, 'abort')

      wrapper.vm.abort()

      expect(abortSpy).toHaveBeenCalled()
    })
  })

  describe('Preview', () => {
    it('should generate preview for images', async () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
      const previewUrl = await wrapper.vm.getPreviewUrl(file)

      expect(previewUrl).toContain('blob:')
    })

    it('should return null for non-image files', async () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'test.txt', { type: 'text/plain' })
      const previewUrl = await wrapper.vm.getPreviewUrl(file)

      expect(previewUrl).toBeNull()
    })
  })

  describe('Custom Slots', () => {
    it('should render default slot content', () => {
      wrapper = createWrapper({}, {
        slots: {
          default: '<div class="custom-content">Custom</div>'
        }
      })

      expect(wrapper.find('.custom-content').exists()).toBe(true)
    })

    it('should render tip slot content', () => {
      wrapper = createWrapper({}, {
        slots: {
          tip: '<div class="custom-tip">Custom Tip</div>'
        }
      })

      expect(wrapper.find('.custom-tip').exists()).toBe(true)
    })
  })

  describe('Edge Cases', () => {
    it('should handle duplicate file names', () => {
      wrapper = createWrapper()

      const file1 = new File(['content1'], 'same.jpg', { type: 'image/jpeg' })
      const file2 = new File(['content2'], 'same.jpg', { type: 'image/jpeg' })

      wrapper.vm.handleChange({ raw: file1 })
      wrapper.vm.handleChange({ raw: file2 })

      expect(wrapper.vm.fileList).toHaveLength(2)
    })

    it('should handle zero byte files', () => {
      wrapper = createWrapper()

      const emptyFile = new File([], 'empty.jpg', { type: 'image/jpeg' })

      expect(wrapper.vm.beforeUpload(emptyFile)).toBe(false)
    })

    it('should handle files without type', () => {
      wrapper = createWrapper()

      const file = new File(['test'], 'unknown', {})

      // Should accept when accept is '*'
      expect(wrapper.vm.beforeUpload(file)).toBe(true)
    })

    it('should handle rapid file selection', () => {
      wrapper = createWrapper()

      const files = Array.from({ length: 10 }, (_, i) =>
        new File([`content${i}`], `file${i}.jpg`, { type: 'image/jpeg' })
      )

      files.forEach(file => wrapper.vm.handleChange({ raw: file }))

      expect(wrapper.vm.fileList).toHaveLength(10)
    })
  })
})
