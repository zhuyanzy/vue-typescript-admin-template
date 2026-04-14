import { shallowMount, createLocalVue, Wrapper } from '@vue/test-utils'
import VueRouter from 'vue-router'
import Vuex from 'vuex'
import ElementUI from 'element-ui'
import ArticleDetail from '@/views/example/components/ArticleDetail.vue'
import * as articlesApi from '@/api/articles'
import * as usersApi from '@/api/users'

vi.mock('@/api/articles')
vi.mock('@/api/users')

const localVue = createLocalVue()
localVue.use(VueRouter)
localVue.use(Vuex)
localVue.use(ElementUI)

const router = new VueRouter()

describe('ArticleDetail Component', () => {
  type ArticleDetailInstance = InstanceType<typeof ArticleDetail>
  let wrapper: Wrapper<ArticleDetailInstance>
  let vm: ArticleDetailInstance

  beforeEach(() => {
    vi.clearAllMocks()
    wrapper = shallowMount(ArticleDetail, {
      localVue,
      router,
      propsData: {
        isEdit: false
      },
      stubs: {
        'sticky': true,
        'material-input': true,
        'tinymce': true,
        'upload-image': true,
        'warning': true,
        'comment-dropdown': true,
        'platform-dropdown': true,
        'source-url-dropdown': true,
        'el-date-picker': true,
        'el-rate': true,
        'el-select': true,
        'el-option': true
      },
      mocks: {
        $t: (msg: string) => msg,
        $message: vi.fn(),
        $notify: vi.fn(),
        $route: {
          params: {},
          path: '/example/create'
        }
      }
    })
    vm = wrapper.vm as ArticleDetailInstance
  })

  afterEach(() => {
    wrapper.destroy()
  })

  describe('Initial State', () => {
    it('should initialize with default form data', () => {
      expect(vm.postForm).toBeDefined()
      expect(vm.loading).toBe(false)
      expect(vm.tinymceActive).toBe(true)
    })

    it('should have correct validation rules', () => {
      expect(vm.rules.imageURL).toBeDefined()
      expect(vm.rules.title).toBeDefined()
      expect(vm.rules.fullContent).toBeDefined()
      expect(vm.rules.sourceURL).toBeDefined()
    })

    it('should compute abstractContentLength correctly', () => {
      vm.postForm.abstractContent = 'Hello World'
      expect(vm.abstractContentLength).toBe(11)
    })
  })

  describe('Form Validation', () => {
    describe('Required Fields Validation', () => {
      it('should validate required empty fields with error message', done => {
        const callback = vi.fn()
        vm.validateRequire({ field: 'title' }, '', callback)

        vm.$nextTick(() => {
          expect(vm.$message).toHaveBeenCalledWith({
            message: 'title is required',
            type: 'error'
          })
          expect(callback).toHaveBeenCalledWith(new Error('title is required'))
          done()
        })
      })

      it('should show specific message for imageURL field', done => {
        const callback = vi.fn()
        vm.validateRequire({ field: 'imageURL' }, '', callback)

        vm.$nextTick(() => {
          expect(vm.$message).toHaveBeenCalledWith({
            message: 'Upload cover image is required',
            type: 'error'
          })
          done()
        })
      })

      it('should pass validation for non-empty fields', done => {
        const callback = vi.fn()
        vm.validateRequire({ field: 'title' }, 'Test Title', callback)

        vm.$nextTick(() => {
          expect(callback).toHaveBeenCalledWith()
          done()
        })
      })
    })

    describe('Source URL Validation', () => {
      it('should validate empty source URL', done => {
        const callback = vi.fn()
        vm.validateSourceUrl({}, '', callback)

        vm.$nextTick(() => {
          expect(callback).toHaveBeenCalledWith()
          done()
        })
      })

      it('should accept valid URL', done => {
        const callback = vi.fn()
        vm.validateSourceUrl({}, 'https://example.com/article', callback)

        vm.$nextTick(() => {
          expect(vm.$message).not.toHaveBeenCalled()
          expect(callback).toHaveBeenCalledWith()
          done()
        })
      })

      it('should reject invalid URL with error message', done => {
        const callback = vi.fn()
        vm.validateSourceUrl({}, 'not-a-valid-url', callback)

        vm.$nextTick(() => {
          expect(vm.$message).toHaveBeenCalledWith({
            message: 'Invalid URL',
            type: 'error'
          })
          expect(callback).toHaveBeenCalledWith(new Error('Invalid URL'))
          done()
        })
      })
    })
  })

  describe('Form Submission', () => {
    it('should publish form successfully when valid', async () => {
      const validateMock = vi.fn((callback: (valid: boolean) => void) => {
        callback(true)
      })

      vm.$refs = {
        postForm: { validate: validateMock } as any
      }

      vm.postForm.status = ''
      vm.submitForm()

      await vm.$nextTick()

      expect(vm.loading).toBe(true)
      expect(vm.$notify).toHaveBeenCalledWith({
        title: 'Success',
        message: 'The post published successfully',
        type: 'success',
        duration: 2000
      })
      expect(vm.postForm.status).toBe('published')

      setTimeout(async () => {
        await vm.$nextTick()
        expect(vm.loading).toBe(false)
      }, 600)
    })

    it('should not publish form when invalid', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const validateMock = vi.fn((callback: (valid: boolean) => void) => {
        callback(false)
      })

      vm.$refs = {
        postForm: { validate: validateMock } as any
      }

      const result = vm.submitForm()

      expect(vm.loading).toBe(false)
      expect(vm.$notify).not.toHaveBeenCalled()
      expect(result).toBe(false)
      expect(console.error).toHaveBeenCalledWith('Submit Error!')

      consoleSpy.mockRestore()
    })
  })

  describe('Draft Saving', () => {
    it('should save draft when title and content are filled', () => {
      vm.postForm.title = 'Test Title'
      vm.postForm.fullContent = 'Test Content'
      vm.postForm.status = ''

      vm.draftForm()

      expect(vm.$message).toHaveBeenCalledWith({
        message: 'The draft saved successfully',
        type: 'success',
        showClose: true,
        duration: 1000
      })
      expect(vm.postForm.status).toBe('draft')
    })

    it('should show warning when title is empty', () => {
      vm.postForm.title = ''
      vm.postForm.fullContent = 'Test Content'

      vm.draftForm()

      expect(vm.$message).toHaveBeenCalledWith({
        message: 'Title and detail content are required',
        type: 'warning'
      })
      expect(vm.postForm.status).toBe('')
    })

    it('should show warning when content is empty', () => {
      vm.postForm.title = 'Test Title'
      vm.postForm.fullContent = ''

      vm.draftForm()

      expect(vm.$message).toHaveBeenCalledWith({
        message: 'Title and detail content are required',
        type: 'warning'
      })
    })
  })

  describe('Timestamp Computed Property', () => {
    it('should get timestamp correctly', () => {
      const testDate = new Date(2024, 0, 15)
      vm.postForm.timestamp = testDate.toISOString()

      expect(vm.timestamp).toBe(+new Date(testDate.toISOString()))
    })

    it('should set timestamp correctly', () => {
      const timestamp = 1705307445000
      vm.timestamp = timestamp

      expect(vm.postForm.timestamp).toBe(timestamp)
    })
  })

  describe('Remote User Search', () => {
    it('should fetch and populate user list options', async () => {
      const mockResponse = {
        data: {
          items: [
            { name: 'User One' },
            { name: 'User Two' },
            { name: 'User Three' }
          ]
        }
      }
      vi.mocked(usersApi.getUsers).mockResolvedValue(mockResponse)

      await vm.getRemoteUserList('User')

      expect(usersApi.getUsers).toHaveBeenCalledWith({ name: 'User' })
      expect(vm.userListOptions).toEqual(['User One', 'User Two', 'User Three'])
    })

    it('should handle empty response gracefully', async () => {
      const mockResponse = {
        data: {
          items: null
        }
      }
      vi.mocked(usersApi.getUsers).mockResolvedValue(mockResponse as any)

      vm.userListOptions = ['previous']
      await vm.getRemoteUserList('Nonexistent')

      expect(vm.userListOptions).toEqual(['previous'])
    })
  })

  describe('Edit Mode', () => {
    it('should fetch article data in edit mode', async () => {
      const mockArticle = {
        id: 123,
        title: 'Existing Article',
        abstractContent: 'Existing Content',
        status: 'draft'
      }
      vi.mocked(articlesApi.getArticle).mockResolvedValue({
        data: { article: mockArticle }
      })

      const editWrapper = shallowMount(ArticleDetail, {
        localVue,
        router,
        propsData: { isEdit: true },
        stubs: {
          'sticky': true,
          'material-input': true,
          'tinymce': true,
          'upload-image': true,
          'warning': true
        },
        mocks: {
          $t: (msg: string) => msg,
          $message: vi.fn(),
          $notify: vi.fn(),
          $route: {
            params: { id: '123' },
            path: '/example/edit/123'
          }
        }
      })

      await new Promise(resolve => setTimeout(resolve, 100))

      expect(articlesApi.getArticle).toHaveBeenCalledWith(123, expect.anything())

      editWrapper.destroy()
    })
  })

  describe('Lifecycle Hooks', () => {
    it('should deactivate tinymce on deactivated', () => {
      vm.deactivated()
      expect(vm.tinymceActive).toBe(false)
    })

    it('should activate tinymce on activated', () => {
      vm.tinymceActive = false
      vm.activated()
      expect(vm.tinymceActive).toBe(true)
    })
  })
})
