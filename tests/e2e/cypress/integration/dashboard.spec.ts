/// <reference types="cypress" />

/**
 * E2E Tests for Dashboard Flow
 * Tests the main dashboard functionality including:
 * - Page access after login
 * - Sidebar navigation
 * - User menu interactions
 * - Logout flow
 */

describe('Dashboard Flow', () => {
  beforeEach(() => {
    // Login before each test
    cy.login('admin', '111111')
    cy.visit('/dashboard')
  })

  describe('Page Access', () => {
    it('should access dashboard after login', () => {
      cy.url().should('include', '/dashboard')
      cy.get('.dashboard-container').should('be.visible')
    })

    it('should display dashboard title', () => {
      cy.get('.dashboard-container').should('contain', 'Dashboard')
    })

    it('should redirect to login when not authenticated', () => {
      // Clear token
      cy.clearLocalStorage()
      cy.clearCookies()
      
      // Try to access dashboard
      cy.visit('/dashboard')
      
      // Should redirect to login
      cy.url().should('include', '/login')
    })
  })

  describe('Sidebar Navigation', () => {
    it('should display sidebar', () => {
      cy.get('.sidebar-container').should('be.visible')
    })

    it('should toggle sidebar when hamburger is clicked', () => {
      // Check initial state
      cy.get('.sidebar-container').should('be.visible')

      // Click hamburger
      cy.get('.hamburger-container').click()

      // Sidebar should be hidden or collapsed
      cy.get('.sidebar-container').should('have.class', 'hideSidebar')

      // Click again to show
      cy.get('.hamburger-container').click()
      cy.get('.sidebar-container').should('not.have.class', 'hideSidebar')
    })

    it('should navigate to different routes via sidebar', () => {
      // Click on a menu item
      cy.get('.el-menu-item').contains('Documentation').click()
      cy.url().should('include', '/documentation')

      // Navigate to another page
      cy.get('.el-menu-item').contains('Guide').click()
      cy.url().should('include', '/guide')
    })

    it('should expand nested menu items', () => {
      // Find a menu with submenu
      cy.get('.el-submenu__title').first().click()
      
      // Submenu should be visible
      cy.get('.el-menu--inline').should('be.visible')
    })
  })

  describe('Header Navigation', () => {
    it('should display navbar', () => {
      cy.get('.navbar').should('be.visible')
    })

    it('should display breadcrumb', () => {
      cy.get('.breadcrumb-container').should('be.visible')
    })

    it('should show correct breadcrumb for current page', () => {
      cy.get('.el-breadcrumb').should('contain', 'Dashboard')
    })

    it('should update breadcrumb on navigation', () => {
      cy.get('.el-menu-item').contains('Documentation').click()
      cy.get('.el-breadcrumb').should('contain', 'Documentation')
    })
  })

  describe('User Menu', () => {
    it('should display user avatar in navbar', () => {
      cy.get('.avatar-container').should('be.visible')
    })

    it('should open user dropdown on click', () => {
      cy.get('.avatar-container').click()
      cy.get('.el-dropdown-menu').should('be.visible')
    })

    it('should show user profile option', () => {
      cy.get('.avatar-container').click()
      cy.get('.el-dropdown-menu').should('contain', 'Profile')
    })

    it('should show settings option', () => {
      cy.get('.avatar-container').click()
      cy.get('.el-dropdown-menu').should('contain', 'Settings')
    })
  })

  describe('Logout Flow', () => {
    it('should logout successfully', () => {
      // Open user menu
      cy.get('.avatar-container').click()

      // Click logout
      cy.intercept('POST', '/users/logout', {
        statusCode: 200,
        body: { code: 20000 }
      }).as('logoutRequest')

      cy.get('.el-dropdown-menu').contains('Log Out').click()

      cy.wait('@logoutRequest')

      // Should redirect to login
      cy.url().should('include', '/login')
    })

    it('should clear token after logout', () => {
      // Verify token exists
      cy.getCookie('vue_typescript_admin_access_token').should('exist')

      // Logout
      cy.get('.avatar-container').click()
      cy.intercept('POST', '/users/logout', { statusCode: 200, body: { code: 20000 } })
      cy.get('.el-dropdown-menu').contains('Log Out').click()

      // Token should be cleared
      cy.getCookie('vue_typescript_admin_access_token').should('not.exist')
    })
  })

  describe('Screen Elements', () => {
    it('should display screenfull button', () => {
      cy.get('.screenfull-container').should('be.visible')
    })

    it('should display size select dropdown', () => {
      cy.get('.size-container').should('be.visible')
    })

    it('should change element size when size is selected', () => {
      cy.get('.size-container').click()
      cy.get('.el-dropdown-menu').contains('Medium').click()
      
      // Check if size is applied (implementation dependent)
      cy.get('html').should('have.class', 'medium')
    })
  })

  describe('Tags View', () => {
    it('should display tags view', () => {
      cy.get('.tags-view-container').should('be.visible')
    })

    it('should show current page tag', () => {
      cy.get('.tags-view-item').should('contain', 'Dashboard')
    })

    it('should close tag on right click and select close', () => {
      // Navigate to create a new tag
      cy.get('.el-menu-item').contains('Documentation').click()
      
      // Right click on tag
      cy.get('.tags-view-item').contains('Documentation').rightclick()
      
      // Select close option
      cy.get('.contextmenu').contains('Close').click()
      
      // Tag should be closed
      cy.get('.tags-view-item').should('not.contain', 'Documentation')
    })
  })

  describe('Responsive Behavior', () => {
    it('should hide sidebar on mobile viewport', () => {
      cy.viewport('iphone-x')
      cy.get('.sidebar-container').should('have.class', 'hideSidebar')
    })

    it('should show mobile menu button on small screens', () => {
      cy.viewport('iphone-x')
      cy.get('.hamburger-container').should('be.visible')
    })
  })
})
