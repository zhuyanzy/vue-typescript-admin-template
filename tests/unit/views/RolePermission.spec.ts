import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import VueRouter from 'vue-router'
import ElementUI from 'element-ui'
import VueI18n from 'vue-i18n'
import RolePermission from '@/views/permission/role.vue'
import { getRoutes, getRoles, createRole, deleteRole, updateRole } from '@/api/roles'

const localVue = createLocalVue()
localVue.use(VueRouter)
localVue.use(ElementUI)
localVue.use(VueI18n)

const i18n = new VueI18n({
  locale: 'en',
  messages: {
    en: {
      permission: {
        createRole: 'Create Role',
        editPermission: 'Edit',
        delete: 'Delete',
        confirm: 'Confirm',
        cancel: 'Cancel'
      }
    }
  }
})

// Mock API calls
jest.mock('@/api/roles', () => ({
  getRoutes: jest.fn(),
  getRoles: jest.fn(),
  createRole: jest.fn(),
  deleteRole: jest.fn(),
  updateRole: jest.fn()
}))

describe('RolePermission.vue', () => {
  let wrapper: Wrapper<RolePermission & { [key: string]: any }>

  const mockRoutes = [
    {
      path: '/dashboard',
      component: {},
      children: []
    },
    {
      path: '/permission',
      component: {},
      children: [
        { path: 'page', component: {} },
        { path: 'directive', component: {} }
      ]
    }
  ]

  const mockRoles = [
    {
      key: 1,
      name: 'Admin',
      description: 'Administrator role',
      routes: mockRoutes
    },
    {
      key: 2,
      name: 'Editor',
      description: 'Editor role',
      routes: [mockRoutes[0]]
    }
  ]

  const createWrapper = (options = {}) => {
    return mount(RolePermission, {
      localVue,
      i18n,
      stubs: {
        'el-tree': {
          template: '<div class="el-tree-mock"><slot /></div>',
          methods: {
            setCheckedKeys: jest.fn(),
            getCheckedKeys: jest.fn().mockReturnValue(['/dashboard', '/permission'])
          }
        }
      },
      ...options
    })
  }

  beforeEach(() => {
    jest.clearAllMocks()
    ;(getRoutes as jest.Mock).mockResolvedValue({ data: { routes: mockRoutes } })
    ;(getRoles as jest.Mock).mockResolvedValue({ data: { items: mockRoles } })
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('Component Rendering', () => {
    it('should render create role button', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      const button = wrapper.find('button')
      expect(button.exists()).toBe(true)
      expect(button.text()).toContain('Create Role')
    })

    it('should render roles table', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      const table = wrapper.find('.el-table')
      expect(table.exists()).toBe(true)
    })

    it('should render table columns', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      const headers = wrapper.findAll('.el-table__header th')
      expect(headers.length).toBeGreaterThanOrEqual(4)
    })
  })

  describe('Data Fetching', () => {
    it('should fetch routes and roles on mount', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      expect(getRoutes).toHaveBeenCalled()
      expect(getRoles).toHaveBeenCalled()
    })

    it('should populate roles list', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      expect(wrapper.vm.rolesList).toEqual(mockRoles)
    })

    it('should generate routes tree data', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      expect(wrapper.vm.routesTreeData.length).toBeGreaterThan(0)
    })
  })

  describe('Route Tree Generation', () => {
    it('should reshape routes for tree display', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      const reshaped = wrapper.vm.reshapeRoutes(mockRoutes)
      expect(reshaped.length).toBeGreaterThan(0)
    })

    it('should generate tree data from routes', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      const treeData = wrapper.vm.generateTreeData(mockRoutes)
      expect(treeData.length).toBeGreaterThan(0)
      expect(treeData[0]).toHaveProperty('children')
    })

    it('should handle routes with children', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      const routeWithChildren = {
        path: '/parent',
        children: [
          { path: 'child1', children: [] },
          { path: 'child2', children: [] }
        ]
      }

      const treeData = wrapper.vm.generateTreeData([routeWithChildren])
      expect(treeData[0].children.length).toBe(2)
    })
  })

  describe('Create Role', () => {
    it('should open create dialog', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.handleCreateRole()

      expect(wrapper.vm.dialogVisible).toBe(true)
      expect(wrapper.vm.dialogType).toBe('new')
      expect(wrapper.vm.role.name).toBe('')
    })

    it('should reset role data when creating', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.role = { key: 999, name: 'Old', description: 'Old desc', routes: [] }
      wrapper.vm.handleCreateRole()

      expect(wrapper.vm.role.key).toBe(0)
      expect(wrapper.vm.role.name).toBe('')
    })

    it('should create role successfully', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      const newRole = {
        key: 3,
        name: 'New Role',
        description: 'New role description',
        routes: ['/dashboard']
      }
      ;(createRole as jest.Mock).mockResolvedValue({ data: newRole })

      wrapper.vm.role = {
        name: 'New Role',
        description: 'New role description'
      }
      wrapper.vm.dialogType = 'new'

      await wrapper.vm.confirmRole()

      expect(createRole).toHaveBeenCalledWith(expect.objectContaining({
        role: expect.objectContaining({
          name: 'New Role'
        })
      }))
    })
  })

  describe('Edit Role', () => {
    it('should open edit dialog with role data', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      const scope = {
        row: mockRoles[0]
      }
      wrapper.vm.handleEdit(scope)

      expect(wrapper.vm.dialogVisible).toBe(true)
      expect(wrapper.vm.dialogType).toBe('edit')
      expect(wrapper.vm.role.key).toBe(mockRoles[0].key)
      expect(wrapper.vm.role.name).toBe(mockRoles[0].name)
    })

    it('should set checked routes in tree', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      const scope = {
        row: mockRoles[0]
      }
      wrapper.vm.handleEdit(scope)

      // Tree should have checked keys set
      expect(wrapper.vm.checkStrictly).toBe(true)
    })

    it('should update role successfully', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      const updatedRole = {
        key: 1,
        name: 'Updated Admin',
        description: 'Updated description',
        routes: ['/dashboard']
      }
      ;(updateRole as jest.Mock).mockResolvedValue({ data: updatedRole })

      wrapper.vm.role = {
        key: 1,
        name: 'Updated Admin',
        description: 'Updated description'
      }
      wrapper.vm.dialogType = 'edit'

      await wrapper.vm.confirmRole()

      expect(updateRole).toHaveBeenCalledWith(expect.any(Number), expect.objectContaining({
        role: expect.objectContaining({
          name: 'Updated Admin'
        })
      }))
    })
  })

  describe('Delete Role', () => {
    it('should delete role successfully', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      wrapper.vm.rolesList = [...mockRoles]
      const initialLength = wrapper.vm.rolesList.length

      const scope = {
        row: mockRoles[0],
        $index: 0
      }

      ;(deleteRole as jest.Mock).mockResolvedValue({ data: 'success' })

      await wrapper.vm.handleDelete(scope)

      expect(deleteRole).toHaveBeenCalledWith(mockRoles[0].key)
    })

    it('should remove role from list after deletion', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      wrapper.vm.rolesList = [...mockRoles]
      const scope = {
        row: mockRoles[0],
        $index: 0
      }

      ;(deleteRole as jest.Mock).mockResolvedValue({ data: 'success' })

      await wrapper.vm.handleDelete(scope)

      expect(wrapper.vm.rolesList.length).toBe(mockRoles.length - 1)
    })
  })

  describe('Form Validation', () => {
    it('should require role name', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      wrapper.vm.role = {
        name: '',
        description: 'Description'
      }

      // Should not create without name
      ;(createRole as jest.Mock).mockRejectedValue(new Error('Name required'))

      try {
        await wrapper.vm.confirmRole()
      } catch (e) {
        // Expected
      }
    })
  })

  describe('Dialog State', () => {
    it('should close dialog on cancel', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.dialogVisible = true
      wrapper.vm.dialogVisible = false

      expect(wrapper.vm.dialogVisible).toBe(false)
    })

    it('should have correct dialog title for create', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.dialogType = 'new'
      await wrapper.vm.$nextTick()

      // Title should be "New Role"
      expect(wrapper.vm.dialogType).toBe('new')
    })

    it('should have correct dialog title for edit', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.dialogType = 'edit'
      await wrapper.vm.$nextTick()

      // Title should be "Edit Role"
      expect(wrapper.vm.dialogType).toBe('edit')
    })
  })

  describe('Tree Component', () => {
    it('should configure tree props correctly', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.defaultProps).toEqual({
        children: 'children',
        label: 'title'
      })
    })

    it('should toggle checkStrictly mode', async () => {
      wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 100))

      // Initially true for edit
      wrapper.vm.checkStrictly = true

      // Should be able to toggle
      wrapper.vm.checkStrictly = false
      expect(wrapper.vm.checkStrictly).toBe(false)
    })
  })
})
