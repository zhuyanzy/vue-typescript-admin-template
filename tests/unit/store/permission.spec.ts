import { PermissionModule } from '@/store/modules/permission'
import { asyncRoutes, constantRoutes } from '@/router'
import { RouteConfig } from 'vue-router'

// Mock router
jest.mock('@/router', () => ({
  asyncRoutes: [
    {
      path: '/permission',
      component: { render: (h: Function) => h('div') },
      children: [
        {
          path: 'page',
          name: 'PagePermission',
          meta: { title: 'Page Permission', roles: ['admin'] }
        },
        {
          path: 'directive',
          name: 'DirectivePermission',
          meta: { title: 'Directive Permission' }
        }
      ]
    },
    {
      path: '/admin',
      component: { render: (h: Function) => h('div') },
      meta: { roles: ['admin'] }
    }
  ],
  constantRoutes: [
    { path: '/login', component: { render: (h: Function) => h('div') } },
    { path: '/404', component: { render: (h: Function) => h('div') } }
  ]
}))

describe('Store:PermissionModule', () => {
  beforeEach(() => {
    // Reset state
    PermissionModule.routes = []
    PermissionModule.dynamicRoutes = []
  })

  describe('State', () => {
    it('should have correct initial state', () => {
      expect(PermissionModule.routes).toEqual([])
      expect(PermissionModule.dynamicRoutes).toEqual([])
    })
  })

  describe('Getters', () => {
    describe('routes', () => {
      it('should return current routes', () => {
        const testRoutes = [{ path: '/test' }] as RouteConfig[]
        PermissionModule.routes = testRoutes

        expect(PermissionModule.routes).toEqual(testRoutes)
      })
    })

    describe('dynamicRoutes', () => {
      it('should return current dynamic routes', () => {
        const testRoutes = [{ path: '/dynamic' }] as RouteConfig[]
        PermissionModule.dynamicRoutes = testRoutes

        expect(PermissionModule.dynamicRoutes).toEqual(testRoutes)
      })
    })
  })

  describe('Mutations', () => {
    describe('SET_ROUTES', () => {
      it('should set routes with constant and dynamic routes', () => {
        const accessedRoutes = [{ path: '/test', component: {} }] as RouteConfig[]

        PermissionModule.SET_ROUTES(accessedRoutes)

        expect(PermissionModule.routes).toEqual([...constantRoutes, ...accessedRoutes])
        expect(PermissionModule.dynamicRoutes).toEqual(accessedRoutes)
      })

      it('should handle empty accessed routes', () => {
        PermissionModule.SET_ROUTES([])

        expect(PermissionModule.routes).toEqual(constantRoutes)
        expect(PermissionModule.dynamicRoutes).toEqual([])
      })
    })
  })

  describe('Actions', () => {
    describe('GenerateRoutes', () => {
      it('should generate routes for admin role', () => {
        const roles = ['admin']

        PermissionModule.GenerateRoutes(roles)

        expect(PermissionModule.dynamicRoutes.length).toBeGreaterThan(0)
        expect(PermissionModule.routes.length).toBeGreaterThan(constantRoutes.length)
      })

      it('should filter routes based on roles', () => {
        const roles = ['editor'] // Not admin

        PermissionModule.GenerateRoutes(roles)

        // Should not include admin-only routes
        const hasAdminRoute = PermissionModule.dynamicRoutes.some(
          (route: RouteConfig) => route.path === '/admin'
        )
        expect(hasAdminRoute).toBe(false)
      })

      it('should include routes without role requirements', () => {
        const roles = ['editor']

        PermissionModule.GenerateRoutes(roles)

        // Should include routes without meta.roles
        const hasDirectiveRoute = PermissionModule.dynamicRoutes.some(
          (route: RouteConfig) => route.path === '/permission' || 
            (route.children && route.children.some(child => child.path === 'directive'))
        )
        expect(hasDirectiveRoute).toBe(true)
      })

      it('should handle multiple roles', () => {
        const roles = ['admin', 'editor']

        PermissionModule.GenerateRoutes(roles)

        expect(PermissionModule.dynamicRoutes.length).toBeGreaterThan(0)
      })

      it('should handle empty roles array', () => {
        const roles: string[] = []

        PermissionModule.GenerateRoutes(roles)

        // Should only have routes without role requirements
        expect(PermissionModule.dynamicRoutes).toEqual([])
      })
    })
  })

  describe('hasPermission', () => {
    it('should return true when route has no meta.roles', () => {
      const route = { path: '/public', meta: {} } as RouteConfig
      const roles = ['editor']

      const result = PermissionModule.hasPermission(route, roles)

      expect(result).toBe(true)
    })

    it('should return true when route has no meta', () => {
      const route = { path: '/public' } as RouteConfig
      const roles = ['editor']

      const result = PermissionModule.hasPermission(route, roles)

      expect(result).toBe(true)
    })

    it('should return true when user has required role', () => {
      const route = { path: '/admin', meta: { roles: ['admin'] } } as RouteConfig
      const roles = ['admin', 'editor']

      const result = PermissionModule.hasPermission(route, roles)

      expect(result).toBe(true)
    })

    it('should return false when user does not have required role', () => {
      const route = { path: '/admin', meta: { roles: ['admin'] } } as RouteConfig
      const roles = ['editor']

      const result = PermissionModule.hasPermission(route, roles)

      expect(result).toBe(false)
    })

    it('should handle multiple required roles', () => {
      const route = { path: '/special', meta: { roles: ['admin', 'superuser'] } } as RouteConfig
      const roles = ['editor']

      const result = PermissionModule.hasPermission(route, roles)

      expect(result).toBe(false)
    })

    it('should return true when any role matches', () => {
      const route = { path: '/special', meta: { roles: ['admin', 'superuser'] } } as RouteConfig
      const roles = ['superuser']

      const result = PermissionModule.hasPermission(route, roles)

      expect(result).toBe(true)
    })
  })

  describe('filterAsyncRoutes', () => {
    it('should filter routes recursively', () => {
      const routes = [
        {
          path: '/parent',
          meta: { roles: ['admin'] },
          children: [
            { path: 'child1', meta: { roles: ['admin'] } },
            { path: 'child2', meta: { roles: ['editor'] } }
          ]
        }
      ] as RouteConfig[]
      const roles = ['admin']

      const result = PermissionModule.filterAsyncRoutes(routes, roles)

      expect(result.length).toBe(1)
      expect(result[0].children?.length).toBe(1)
      expect(result[0].children?.[0].path).toBe('child1')
    })

    it('should keep route when all children are accessible', () => {
      const routes = [
        {
          path: '/parent',
          children: [
            { path: 'child1' },
            { path: 'child2' }
          ]
        }
      ] as RouteConfig[]
      const roles = ['editor']

      const result = PermissionModule.filterAsyncRoutes(routes, roles)

      expect(result.length).toBe(1)
      expect(result[0].children?.length).toBe(2)
    })

    it('should remove parent when no children are accessible', () => {
      const routes = [
        {
          path: '/parent',
          meta: { roles: ['admin'] },
          children: [
            { path: 'child1', meta: { roles: ['admin'] } }
          ]
        }
      ] as RouteConfig[]
      const roles = ['editor']

      const result = PermissionModule.filterAsyncRoutes(routes, roles)

      expect(result.length).toBe(0)
    })
  })
})
