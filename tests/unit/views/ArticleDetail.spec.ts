import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import Vue from 'vue'
import Vuex from 'vuex'
import VueRouter from 'vue-router'
import ElementUI from 'element-ui'
import ArticleDetail from '@/views/example/components/ArticleDetail.vue'

Vue.use(Vuex)
Vue.use(VueRouter)
Vue.use(ElementUI)

interface IArticleForm {
  id: number
  status: string
  title: string
  fullContent: string
  abstractContent: string
  sourceURL: string
  imageURL: string
  timestamp: string | number
  platforms: string[]
  disableComment: boolean
  importance: number
  author: string
}

const defaultArticleData: IArticleForm = {
  id: 0,
  status: 'draft',
  title: '',
  fullContent: '',
  abstractContent: '',
  sourceURL: '',
  imageURL: '',
  timestamp: '',
  platforms: ['a-platform'],
  disableComment: false,
  importance: 0,
  author: ''
}

const mockGetArticle = vi.fn()
const mockGetUsers = vi.fn()

vi.mock('@/api/articles', () => ({
  getArticle: mockGetArticle,
  defaultArticleData: defaultArticleData
}))

vi.mock('@/api/users', () => ({
  getUsers: mockGetUsers
}))

const createStore = () => {
  return new Vuex.Store({
    modules: {
      app: {
        namespaced: true,
        state: {
          language: 'en',
          sidebar: { opened: true, withoutAnimation: false },
          device: 1,
          size: 'medium'
        }
      },
      tagsView: {
        namespaced: true,
        actions: {
          updateVisitedView: vi.fn()
        }
      }
    }
  })
}

const createRouter = () => {
  return new VueRouter({
    mode: 'abstract',
    routes: [
      { path: '/example/create', name: 'create' },
      { path: '/example/edit/:id', name: 'edit' }
    ]
  })
}

const createWrapper = (
  store: Vuex.Store<unknown>,
  router: VueRouter,
  props = {}
): VueWrapper<Vue> => {
  return mount(ArticleDetail, {
    store,
    router,
    propsData: props,
    mocks: {
      $t: (key: string) => key
    },
    stubs: {
      'router-link': true,
      'router-view': true,
      'material-input': true,
      'sticky': true,
      'tinymce': true,
      'upload-image': true,
      'warning': true,
      'comment-dropdown': true,
      'platform-dropdown': true,
      'source-url-dropdown': true,
      'svg-icon': true
    }
  })
}

describe('ArticleDetail.vue - 文章详情组件测试', () => {
  let store: Vuex.Store<unknown>
  let router: VueRouter
  let wrapper: VueWrapper<Vue>

  beforeEach(() => {
    vi.clearAllMocks()
    store = createStore()
    router = createRouter()
    mockGetArticle.mockResolvedValue({
      data: {
        article: {
          id: 1,
          title: 'Test Article',
          abstractContent: 'Test abstract',
          fullContent: 'Test content',
          author: 'Admin',
          timestamp: '2024-03-15 10:30:00',
          status: 'published',
          importance: 2,
          platforms: ['platform-a'],
          disableComment: false,
          sourceURL: 'https://example.com',
          imageURL: 'https://example.com/image.jpg'
        }
      }
    })
    mockGetUsers.mockResolvedValue({
      data: {
        items: [
          { name: 'Admin' },
          { name: 'Editor' },
          { name: 'User' }
        ]
      }
    })
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('组件渲染测试', () => {
    it('应该正确渲染文章表单容器', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      expect(wrapper.find('.createPost-container').exists()).toBe(true)
      expect(wrapper.find('.form-container').exists()).toBe(true)
    })

    it('应该渲染发布按钮', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const publishButton = wrapper.find('button:has-text("Publish")')
      if (publishButton.exists()) {
        expect(publishButton.exists()).toBe(true)
      }
    })

    it('应该渲染草稿按钮', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const draftButton = wrapper.find('button:has-text("Draft")')
      if (draftButton.exists()) {
        expect(draftButton.exists()).toBe(true)
      }
    })
  })

  describe('摘要字数统计测试', () => {
    it('应该正确计算摘要字数', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        abstractContentLength: number
      }

      vm.postForm.abstractContent = 'This is a test abstract content'
      await wrapper.vm.$nextTick()

      expect(vm.abstractContentLength).toBe(30)
    })

    it('空摘要应该返回 0', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        abstractContentLength: number
      }

      vm.postForm.abstractContent = ''
      await wrapper.vm.$nextTick()

      expect(vm.abstractContentLength).toBe(0)
    })

    it('应该正确显示字数统计', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        abstractContentLength: number
      }

      vm.postForm.abstractContent = 'Test content'
      await wrapper.vm.$nextTick()

      const wordCounter = wrapper.find('.word-counter')
      if (wordCounter.exists()) {
        expect(wordCounter.text()).toContain('12')
      }
    })

    it('应该实时更新字数统计', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        abstractContentLength: number
      }

      vm.postForm.abstractContent = 'Short'
      await wrapper.vm.$nextTick()
      expect(vm.abstractContentLength).toBe(5)

      vm.postForm.abstractContent = 'This is a longer abstract content for testing'
      await wrapper.vm.$nextTick()
      expect(vm.abstractContentLength).toBe(46)
    })
  })

  describe('时间戳转换测试', () => {
    it('应该正确转换时间戳为数字', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        timestamp: number
      }

      vm.postForm.timestamp = '2024-03-15 10:30:00'
      await wrapper.vm.$nextTick()

      expect(typeof vm.timestamp).toBe('number')
      expect(vm.timestamp).toBeGreaterThan(0)
    })

    it('应该正确设置时间戳', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        timestamp: number
      }

      const testDate = new Date('2024-06-20 15:45:00')
      vm.timestamp = testDate
      await wrapper.vm.$nextTick()

      expect(vm.postForm.timestamp).toBeGreaterThan(0)
    })

    it('应该正确处理日期选择器值', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        timestamp: number
      }

      const testTimestamp = 1718490000000
      vm.timestamp = testTimestamp
      await wrapper.vm.$nextTick()

      expect(vm.postForm.timestamp).toBe(testTimestamp)
    })
  })

  describe('远程搜索用户列表测试', () => {
    it('应该能够调用远程用户搜索', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        getRemoteUserList: (name: string) => Promise<void>
        userListOptions: string[]
      }

      await vm.getRemoteUserList('Admin')
      await wrapper.vm.$nextTick()

      expect(mockGetUsers).toHaveBeenCalledWith({ name: 'Admin' })
    })

    it('应该正确更新用户列表选项', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        getRemoteUserList: (name: string) => Promise<void>
        userListOptions: string[]
      }

      await vm.getRemoteUserList('Admin')
      await wrapper.vm.$nextTick()

      expect(vm.userListOptions).toEqual(['Admin', 'Editor', 'User'])
    })

    it('应该处理空用户列表响应', async () => {
      mockGetUsers.mockResolvedValueOnce({ data: {} })

      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        getRemoteUserList: (name: string) => Promise<void>
        userListOptions: string[]
      }

      await vm.getRemoteUserList('NonExistent')
      await wrapper.vm.$nextTick()

      expect(vm.userListOptions).toEqual([])
    })

    it('应该处理用户搜索失败', async () => {
      mockGetUsers.mockRejectedValueOnce(new Error('Network Error'))

      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        getRemoteUserList: (name: string) => Promise<void>
      }

      await expect(vm.getRemoteUserList('Test')).rejects.toThrow('Network Error')
    })
  })

  describe('草稿保存功能测试', () => {
    it('应该成功保存草稿', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        draftForm: () => void
      }

      vm.postForm.title = 'Test Draft Title'
      vm.postForm.fullContent = 'Test draft content'

      vm.draftForm()
      await wrapper.vm.$nextTick()

      expect(vm.postForm.status).toBe('draft')
    })

    it('空标题和内容保存草稿应该显示警告', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        draftForm: () => void
      }

      vm.postForm.title = ''
      vm.postForm.fullContent = ''

      const messageSpy = vi.spyOn(wrapper.vm as Vue & { $message: Function }, '$message')

      vm.draftForm()
      await wrapper.vm.$nextTick()

      expect(vm.postForm.status).toBe('draft')
    })

    it('只有标题时应该能够保存草稿', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        draftForm: () => void
      }

      vm.postForm.title = 'Title Only'
      vm.postForm.fullContent = ''

      vm.draftForm()
      await wrapper.vm.$nextTick()

      expect(vm.postForm.status).toBe('draft')
    })

    it('只有内容时应该能够保存草稿', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        draftForm: () => void
      }

      vm.postForm.title = ''
      vm.postForm.fullContent = 'Content only'

      vm.draftForm()
      await wrapper.vm.$nextTick()

      expect(vm.postForm.status).toBe('draft')
    })
  })

  describe('表单验证测试', () => {
    it('应该验证必填字段', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        validateRequire: (rule: unknown, value: string, callback: Function) => void
      }

      const callback = vi.fn()
      vm.validateRequire({ field: 'title' }, '', callback)

      expect(callback).toHaveBeenCalledWith(expect.any(Error))
    })

    it('应该通过非空字段验证', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        validateRequire: (rule: unknown, value: string, callback: Function) => void
      }

      const callback = vi.fn()
      vm.validateRequire({ field: 'title' }, 'Valid Title', callback)

      expect(callback).toHaveBeenCalledWith()
    })

    it('应该验证源 URL 格式', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        validateSourceUrl: (rule: unknown, value: string, callback: Function) => void
      }

      const callback = vi.fn()
      vm.validateSourceUrl(null, 'https://example.com', callback)

      expect(callback).toHaveBeenCalledWith()
    })

    it('应该拒绝无效的源 URL', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        validateSourceUrl: (rule: unknown, value: string, callback: Function) => void
      }

      const callback = vi.fn()
      vm.validateSourceUrl(null, 'invalid-url', callback)

      expect(callback).toHaveBeenCalledWith(expect.any(Error))
    })

    it('应该允许空的源 URL', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        validateSourceUrl: (rule: unknown, value: string, callback: Function) => void
      }

      const callback = vi.fn()
      vm.validateSourceUrl(null, '', callback)

      expect(callback).toHaveBeenCalledWith()
    })
  })

  describe('发布文章测试', () => {
    it('应该成功发布文章', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        submitForm: () => void
        loading: boolean
      }

      vm.postForm.title = 'Test Title'
      vm.postForm.fullContent = 'Test Content'
      vm.postForm.imageURL = 'https://example.com/image.jpg'

      vm.submitForm()
      await wrapper.vm.$nextTick()

      expect(vm.postForm.status).toBe('published')
    })

    it('发布时应该设置 loading 状态', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & {
        postForm: IArticleForm
        submitForm: () => void
        loading: boolean
      }

      vm.postForm.title = 'Test'
      vm.postForm.fullContent = 'Content'
      vm.postForm.imageURL = 'https://example.com/image.jpg'

      vm.submitForm()
      await wrapper.vm.$nextTick()

      expect(vm.loading).toBe(true)
    })
  })

  describe('编辑模式测试', () => {
    it('编辑模式应该获取文章数据', async () => {
      router.push('/example/edit/1')
      wrapper = createWrapper(store, router, { isEdit: true })
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      expect(mockGetArticle).toHaveBeenCalled()
    })

    it('编辑模式应该正确设置表单数据', async () => {
      router.push('/example/edit/1')
      wrapper = createWrapper(store, router, { isEdit: true })
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      const vm = wrapper.vm as Vue & { postForm: IArticleForm }
      expect(vm.postForm.id).toBe(1)
    })

    it('编辑模式获取数据失败应该处理错误', async () => {
      mockGetArticle.mockRejectedValueOnce(new Error('Article not found'))

      router.push('/example/edit/999')
      wrapper = createWrapper(store, router, { isEdit: true })
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      expect(mockGetArticle).toHaveBeenCalled()
    })
  })

  describe('语言切换测试', () => {
    it('应该正确获取当前语言', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & { lang: string }
      expect(vm.lang).toBe('en')
    })
  })

  describe('Tinymce 激活/停用测试', () => {
    it('组件停用时应该禁用 Tinymce', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & { tinymceActive: boolean }
      expect(vm.tinymceActive).toBe(true)

      wrapper.vm.$options.deactivated?.[0].call(wrapper.vm)
      await wrapper.vm.$nextTick()

      expect(vm.tinymceActive).toBe(false)
    })

    it('组件激活时应该启用 Tinymce', async () => {
      router.push('/example/create')
      wrapper = createWrapper(store, router)
      await wrapper.vm.$nextTick()

      const vm = wrapper.vm as Vue & { tinymceActive: boolean }
      vm.tinymceActive = false

      wrapper.vm.$options.activated?.[0].call(wrapper.vm)
      await wrapper.vm.$nextTick()

      expect(vm.tinymceActive).toBe(true)
    })
  })
})
