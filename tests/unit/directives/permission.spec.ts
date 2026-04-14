import { mount, createLocalVue, Wrapper } from '@vue/test-utils'
import ElementUI from 'element-ui'
import permission from '@/directives/permission/index'
import { UserModule } from '@/store/modules/user'

const localVue = createLocalVue()
localVue.use(ElementUI)
localVue.directive('permission', permission)

// Mock UserModule
jest.mock('@/store/modules/user', () => ({
  UserModule: {
    roles: ['admin']
  }
}))

describe('v-permission Directive', () => {
  let wrapper: Wrapper<Vue>

  const createWrapper = (template: string, options = {}) => {
    return mount(
      {
        template,
        data() {
          return {}
        }
      },
      {
        localVue,
        ...options
      }
    )
  }

  afterEach(() => {
    if (wrapper) {
      wrapper.destroy()
    }
  })

  describe('Role-based Permission', () => {
    it('should show element when user has required role', () => {
      ;(UserModule as any).roles = ['admin']
      
      wrapper = createWrapper(`
        <div>
          <button v-permission="['admin']">Admin Button</button>
        </div>
      `)

      const button = wrapper.find('button')
      expect(button.isVisible()).toBe(true)
    })

    it('should hide element when user does not have required role', () => {
      ;(UserModule as any).roles = ['editor']
      
      wrapper = createWrapper(`
        <div>
          <button v-permission="['admin']">Admin Button</button>
        </div>
      `)

      const button = wrapper.find('button')
      expect(button.isVisible()).toBe(false)
    })

    it('should show element when user has one of multiple required roles', () => {
      ;(UserModule as any).roles = ['editor']
      
      wrapper = createWrapper(`
        <div>
          <button v-permission="['admin', 'editor']">Mixed Button</button>
        </div>
      `)

      const button = wrapper.find('button')
      expect(button.isVisible()).toBe(true)
    })

    it('should hide element when user has none of multiple required roles', () => {
      ;(UserModule as any).roles = ['user']
      
      wrapper = createWrapper(`
        <div>
          <button v-permission="['admin', 'editor']">Mixed Button</button>
        </div>
      `)

      const button = wrapper.find('button')
      expect(button.isVisible()).toBe(false)
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty roles array', () => {
      ;(UserModule as any).roles = ['admin']
      
      wrapper = createWrapper(`
        <div>
          <button v-permission="[]">No Roles Button</button>
        </div>
      `)

      const button = wrapper.find('button')
      expect(button.isVisible()).toBe(false)
    })

    it('should handle undefined roles', () => {
      ;(UserModule as any).roles = undefined
      
      wrapper = createWrapper(`
        <div>
          <button v-permission="['admin']">Admin Button</button>
        </div>
      `)

      const button = wrapper.find('button')
      expect(button.isVisible()).toBe(false)
    })

    it('should handle empty user roles', () => {
      ;(UserModule as any).roles = []
      
      wrapper = createWrapper(`
        <div>
          <button v-permission="['admin']">Admin Button</button>
        </div>
      `)

      const button = wrapper.find('button')
      expect(button.isVisible()).toBe(false)
    })

    it('should handle single string role', () => {
      ;(UserModule as any).roles = ['admin']
      
      wrapper = createWrapper(`
        <div>
          <button v-permission="'admin'">Admin Button</button>
        </div>
      `)

      const button = wrapper.find('button')
      expect(button.isVisible()).toBe(true)
    })
  })

  describe('Multiple Elements', () => {
    it('should handle multiple elements with different permissions', () => {
      ;(UserModule as any).roles = ['admin']
      
      wrapper = createWrapper(`
        <div>
          <button v-permission="['admin']" class="admin-btn">Admin</button>
          <button v-permission="['editor']" class="editor-btn">Editor</button>
          <button v-permission="['admin', 'editor']" class="both-btn">Both</button>
        </div>
      `)

      expect(wrapper.find('.admin-btn').isVisible()).toBe(true)
      expect(wrapper.find('.editor-btn').isVisible()).toBe(false)
      expect(wrapper.find('.both-btn').isVisible()).toBe(true)
    })
  })

  describe('Dynamic Updates', () => {
    it('should update visibility when roles change', async () => {
      ;(UserModule as any).roles = ['admin']
      
      wrapper = createWrapper(`
        <div>
          <button v-permission="['admin']">Admin Button</button>
        </div>
      `)

      expect(wrapper.find('button').isVisible()).toBe(true)

      // Change roles
      ;(UserModule as any).roles = ['editor']
      
      // Re-mount to simulate role change
      wrapper.destroy()
      wrapper = createWrapper(`
        <div>
          <button v-permission="['admin']">Admin Button</button>
        </div>
      `)

      expect(wrapper.find('button').isVisible()).toBe(false)
    })
  })
})
