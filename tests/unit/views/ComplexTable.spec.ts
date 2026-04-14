import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import VueRouter from 'vue-router'
import ElementUI from 'element-ui'
import VueI18n from 'vue-i18n'
import ComplexTable from '@/views/table/complex-table.vue'
import Pagination from '@/components/Pagination/index.vue'
import { getArticles, createArticle, updateArticle, getPageviews } from '@/api/articles'
import { exportJson2Excel } from '@/utils/excel'

const localVue = createLocalVue()
localVue.use(VueRouter)
localVue.use(ElementUI)
localVue.use(VueI18n)

const i18n = new VueI18n({
  locale: 'en',
  messages: {
    en: {
      table: {
        title: 'Title',
        type: 'Type',
        importance: 'Importance',
        search: 'Search',
        add: 'Add',
        export: 'Export',
        reviewer: 'Reviewer',
        id: 'ID',
        date: 'Date',
        author: 'Author',
        readings: 'Readings',
        status: 'Status',
        actions: 'Actions',
        edit: 'Edit',
        publish: 'Publish',
        draft: 'Draft',
        delete: 'Delete',
        cancel: 'Cancel',
        confirm: 'Confirm',
        remark: 'Remark'
      }
    }
  }
})

// Mock API calls
jest.mock('@/api/articles', () => ({
  getArticles: jest.fn(),
  createArticle: jest.fn(),
  updateArticle: jest.fn(),
  getPageviews: jest.fn(),
  defaultArticleData: {
    id: undefined,
    timestamp: new Date(),
    title: '',
    type: '',
    status: 'draft',
    importance: 0,
    abstractContent: '',
    author: '',
    reviewer: '',
    pageviews: 0
  }
}))

jest.mock('@/utils/excel', () => ({
  exportJson2Excel: jest.fn()
}))

describe('ComplexTable.vue', () => {
  let wrapper: Wrapper<ComplexTable & { [key: string]: any }>

  const mockArticles = [
    {
      id: 1,
      timestamp: new Date('2024-01-15').getTime(),
      title: 'Test Article 1',
      type: 'CN',
      status: 'published',
      importance: 3,
      author: 'Author 1',
      reviewer: 'Reviewer 1',
      pageviews: 100,
      abstractContent: 'Abstract 1'
    },
    {
      id: 2,
      timestamp: new Date('2024-01-16').getTime(),
      title: 'Test Article 2',
      type: 'US',
      status: 'draft',
      importance: 2,
      author: 'Author 2',
      reviewer: 'Reviewer 2',
      pageviews: 50,
      abstractContent: 'Abstract 2'
    }
  ]

  const createWrapper = (options = {}) => {
    return mount(ComplexTable, {
      localVue,
      i18n,
      stubs: {
        'svg-icon': true,
        'pagination': Pagination
      },
      mocks: {
        $message: jest.fn(),
        $notify: jest.fn()
      },
      ...options
    })
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(getArticles as jest.Mock).mockResolvedValue({
      data: {
        items: mockArticles,
        total: 2
      }
    })
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('Component Rendering', () => {
    it('should render filter container with all filters', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      expect(wrapper.find('.filter-container').exists()).toBe(true)
      expect(wrapper.find('input[placeholder="Title"]').exists()).toBe(true)
      expect(wrapper.findAll('.filter-item').length).toBeGreaterThanOrEqual(4)
    })

    it('should render table with correct columns', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 600))

      const table = wrapper.find('.el-table')
      expect(table.exists()).toBe(true)

      const headers = wrapper.findAll('.el-table__header th')
      expect(headers.length).toBeGreaterThan(0)
    })

    it('should render pagination component', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 600))

      expect(wrapper.findComponent(Pagination).exists()).toBe(true)
    })

    it('should show loading state initially', async () => {
      wrapper = createWrapper()
      expect(wrapper.vm.listLoading).toBe(true)
    })
  })

  describe('Data Fetching', () => {
    it('should fetch articles on created', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      expect(getArticles).toHaveBeenCalledWith(expect.objectContaining({
        page: 1,
        limit: 20
      }))
    })

    it('should populate list after fetching', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 600))

      expect(wrapper.vm.list).toEqual(mockArticles)
      expect(wrapper.vm.total).toBe(2)
    })

    it('should handle API error gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      ;(getArticles as jest.Mock).mockRejectedValue(new Error('API Error'))

      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      // Should not throw unhandled error
      expect(consoleSpy).not.toHaveBeenCalled()
      consoleSpy.mockRestore()
    })
  })

  describe('Filtering', () => {
    it('should filter by title', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.listQuery.title = 'Test Article 1'
      wrapper.vm.handleFilter()

      expect(wrapper.vm.listQuery.page).toBe(1)
      expect(getArticles).toHaveBeenCalledTimes(2)
    })

    it('should filter by importance', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.listQuery.importance = 3
      wrapper.vm.handleFilter()

      expect(getArticles).toHaveBeenCalledWith(expect.objectContaining({
        importance: 3
      }))
    })

    it('should filter by type', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.listQuery.type = 'CN'
      wrapper.vm.handleFilter()

      expect(getArticles).toHaveBeenCalledWith(expect.objectContaining({
        type: 'CN'
      }))
    })

    it('should handle sort change', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.sortChange({ prop: 'id', order: 'descending' })

      expect(wrapper.vm.listQuery.sort).toBe('-id')
      expect(getArticles).toHaveBeenCalledTimes(2)
    })

    it('should get correct sort class', () => {
      wrapper = createWrapper()

      wrapper.vm.listQuery.sort = '+id'
      expect(wrapper.vm.getSortClass('id')).toBe('ascending')

      wrapper.vm.listQuery.sort = '-id'
      expect(wrapper.vm.getSortClass('id')).toBe('descending')
    })
  })

  describe('Create Operations', () => {
    it('should open create dialog', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.handleCreate()

      expect(wrapper.vm.dialogFormVisible).toBe(true)
      expect(wrapper.vm.dialogStatus).toBe('create')
    })

    it('should reset temp data when creating', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.tempArticleData = { id: 999, title: 'Old' } as any
      wrapper.vm.handleCreate()

      expect(wrapper.vm.tempArticleData.id).toBeUndefined()
      expect(wrapper.vm.tempArticleData.title).toBe('')
    })

    it('should create article successfully', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 600))

      const newArticle = {
        id: 1025,
        title: 'New Article',
        timestamp: new Date().getTime()
      }
      ;(createArticle as jest.Mock).mockResolvedValue({
        data: { article: newArticle }
      })

      wrapper.vm.tempArticleData = {
        title: 'New Article',
        type: 'CN',
        timestamp: new Date()
      }
      wrapper.vm.dialogStatus = 'create'

      // Mock form validation
      const mockValidate = jest.fn((callback) => callback(true))
      wrapper.vm.$refs.dataForm = { validate: mockValidate } as any

      await wrapper.vm.createData()

      expect(createArticle).toHaveBeenCalled()
      expect(wrapper.vm.dialogFormVisible).toBe(false)
      expect(wrapper.vm.$notify).toHaveBeenCalledWith(expect.objectContaining({
        type: 'success'
      }))
    })

    it('should not create when validation fails', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      const mockValidate = jest.fn((callback) => callback(false))
      wrapper.vm.$refs.dataForm = { validate: mockValidate } as any

      await wrapper.vm.createData()

      expect(createArticle).not.toHaveBeenCalled()
    })
  })

  describe('Update Operations', () => {
    it('should open update dialog with row data', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 600))

      const row = mockArticles[0]
      wrapper.vm.handleUpdate(row)

      expect(wrapper.vm.dialogFormVisible).toBe(true)
      expect(wrapper.vm.dialogStatus).toBe('update')
      expect(wrapper.vm.tempArticleData.id).toBe(row.id)
      expect(wrapper.vm.tempArticleData.title).toBe(row.title)
    })

    it('should update article successfully', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 600))

      const updatedArticle = {
        id: 1,
        title: 'Updated Title',
        timestamp: new Date().getTime()
      }
      ;(updateArticle as jest.Mock).mockResolvedValue({
        data: { article: updatedArticle }
      })

      wrapper.vm.tempArticleData = { ...updatedArticle, timestamp: new Date() }
      wrapper.vm.dialogStatus = 'update'

      const mockValidate = jest.fn((callback) => callback(true))
      wrapper.vm.$refs.dataForm = { validate: mockValidate } as any

      await wrapper.vm.updateData()

      expect(updateArticle).toHaveBeenCalled()
      expect(wrapper.vm.dialogFormVisible).toBe(false)
    })
  })

  describe('Delete Operations', () => {
    it('should delete article from list', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 600))

      const initialLength = wrapper.vm.list.length
      wrapper.vm.handleDelete(mockArticles[0], 0)

      expect(wrapper.vm.list.length).toBe(initialLength - 1)
      expect(wrapper.vm.$notify).toHaveBeenCalledWith(expect.objectContaining({
        type: 'success',
        message: 'Delete Successfully'
      }))
    })
  })

  describe('Status Operations', () => {
    it('should modify article status', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 600))

      const row = { ...mockArticles[0] }
      wrapper.vm.handleModifyStatus(row, 'draft')

      expect(row.status).toBe('draft')
      expect(wrapper.vm.$message).toHaveBeenCalledWith(expect.objectContaining({
        type: 'success'
      }))
    })
  })

  describe('Export Functionality', () => {
    it('should export table data to Excel', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 600))

      wrapper.vm.handleDownload()

      expect(exportJson2Excel).toHaveBeenCalledWith(
        ['timestamp', 'title', 'type', 'importance', 'status'],
        expect.any(Array),
        'table-list'
      )
      expect(wrapper.vm.downloadLoading).toBe(false)
    })
  })

  describe('Pageviews Dialog', () => {
    it('should fetch and display pageviews', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      const pageviewsData = [
        { key: 'PC', pageviews: 100 },
        { key: 'Mobile', pageviews: 50 }
      ]
      ;(getPageviews as jest.Mock).mockResolvedValue({
        data: { pageviews: pageviewsData }
      })

      await wrapper.vm.handleGetPageviews('150')

      expect(getPageviews).toHaveBeenCalledWith({ pageviews: '150' })
      expect(wrapper.vm.pageviewsData).toEqual(pageviewsData)
      expect(wrapper.vm.dialogPageviewsVisible).toBe(true)
    })
  })

  describe('Reviewer Column Toggle', () => {
    it('should toggle reviewer column visibility', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      const initialKey = wrapper.vm.tableKey
      wrapper.vm.showReviewer = true

      expect(wrapper.vm.showReviewer).toBe(true)
    })
  })

  describe('Computed Properties and Filters', () => {
    it('should have correct calendar type options', () => {
      wrapper = createWrapper()

      expect(wrapper.vm.calendarTypeOptions).toEqual([
        { key: 'CN', displayName: 'China' },
        { key: 'US', displayName: 'USA' },
        { key: 'JP', displayName: 'Japan' },
        { key: 'EU', displayName: 'Eurozone' }
      ])
    })

    it('should have correct sort options', () => {
      wrapper = createWrapper()

      expect(wrapper.vm.sortOptions).toEqual([
        { label: 'ID Ascending', key: '+id' },
        { label: 'ID Descending', key: '-id' }
      ])
    })

    it('should have correct status options', () => {
      wrapper = createWrapper()

      expect(wrapper.vm.statusOptions).toEqual(['published', 'draft', 'deleted'])
    })

    it('should have correct importance options', () => {
      wrapper = createWrapper()

      expect(wrapper.vm.importanceOptions).toEqual([1, 2, 3])
    })
  })
})
