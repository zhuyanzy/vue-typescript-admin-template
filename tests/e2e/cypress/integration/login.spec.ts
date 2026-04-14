/// <reference types="cypress" />

/**
 * E2E Tests for Login Flow
 * Tests the complete login process including:
 * - Page rendering
 * - Form validation
 * - Successful login
 * - Failed login
 * - UI interactions
 */

describe('Login Flow', () => {
  beforeEach(() => {
    // Visit login page before each test
    cy.visit('/login')
  })

  describe('Page Rendering', () => {
    it('should display login page with all elements', () => {
      // Check page title
      cy.get('.title').should('be.visible')
      cy.get('.title').should('contain', '系统登录')

      // Check form elements
      cy.get('.login-form').should('be.visible')
      cy.get('input[name="username"]').should('be.visible')
      cy.get('input[name="password"]').should('be.visible')
      cy.get('button[type="primary"]').should('be.visible').and('contain', '登录')

      // Check tips section
      cy.get('.tips').should('be.visible')
    })

    it('should have default values in form fields', () => {
      cy.get('input[name="username"]').should('have.value', 'admin')
      cy.get('input[name="password"]').should('have.value', '111111')
    })

    it('should have password field masked by default', () => {
      cy.get('input[name="password"]').should('have.attr', 'type', 'password')
    })
  })

  describe('Form Interactions', () => {
    it('should allow typing in username field', () => {
      cy.get('input[name="username"]')
        .clear()
        .type('editor')
        .should('have.value', 'editor')
    })

    it('should allow typing in password field', () => {
      cy.get('input[name="password"]')
        .clear()
        .type('newpassword')
        .should('have.value', 'newpassword')
    })

    it('should toggle password visibility when eye icon is clicked', () => {
      // Initially password should be hidden
      cy.get('input[name="password"]').should('have.attr', 'type', 'password')

      // Click show password button
      cy.get('.show-pwd').click()

      // Password should be visible
      cy.get('input[name="password"]').should('have.attr', 'type', 'text')

      // Click again to hide
      cy.get('.show-pwd').click()
      cy.get('input[name="password"]').should('have.attr', 'type', 'password')
    })

    it('should show caps lock tooltip on uppercase input', () => {
      // Trigger caps lock detection
      cy.get('input[name="password"]').trigger('keyup', { key: 'A' })
      
      // Check if tooltip appears (implementation dependent)
      cy.get('.el-tooltip__popper').should('exist')
    })
  })

  describe('Form Validation', () => {
    it('should show error for invalid username', () => {
      cy.get('input[name="username"]').clear().type('invaliduser')
      cy.get('input[name="password"]').clear().type('123456')
      cy.get('button[type="primary"]').click()

      // Should show validation error
      cy.get('.el-form-item__error')
        .should('be.visible')
        .and('contain', 'Please enter the correct user name')
    })

    it('should show error for short password', () => {
      cy.get('input[name="username"]').clear().type('admin')
      cy.get('input[name="password"]').clear().type('123')
      cy.get('button[type="primary"]').click()

      // Should show validation error
      cy.get('.el-form-item__error')
        .should('be.visible')
        .and('contain', 'The password can not be less than 6 digits')
    })

    it('should show error for empty fields', () => {
      cy.get('input[name="username"]').clear()
      cy.get('input[name="password"]').clear()
      cy.get('button[type="primary"]').click()

      // Should show validation errors
      cy.get('.el-form-item__error').should('be.visible')
    })
  })

  describe('Login Actions', () => {
    it('should successfully login with valid credentials', () => {
      // Intercept login API call
      cy.intercept('POST', '/users/login', {
        statusCode: 200,
        body: {
          code: 20000,
          data: {
            accessToken: 'test-token-123'
          }
        }
      }).as('loginRequest')

      // Fill in credentials
      cy.get('input[name="username"]').clear().type('admin')
      cy.get('input[name="password"]').clear().type('111111')

      // Click login button
      cy.get('button[type="primary"]').click()

      // Wait for login request
      cy.wait('@loginRequest')

      // Should redirect to dashboard
      cy.url().should('include', '/dashboard')
    })

    it('should handle login failure', () => {
      // Intercept login API call with error
      cy.intercept('POST', '/users/login', {
        statusCode: 200,
        body: {
          code: 50005,
          message: 'username or password is incorrect'
        }
      }).as('loginRequest')

      // Fill in wrong credentials
      cy.get('input[name="username"]').clear().type('admin')
      cy.get('input[name="password"]').clear().type('wrongpassword')

      // Click login button
      cy.get('button[type="primary"]').click()

      // Wait for login request
      cy.wait('@loginRequest')

      // Should show error message
      cy.get('.el-message--error').should('be.visible')
    })

    it('should show loading state during login', () => {
      // Delay the response
      cy.intercept('POST', '/users/login', {
        delay: 1000,
        statusCode: 200,
        body: {
          code: 20000,
          data: { accessToken: 'test-token' }
        }
      }).as('loginRequest')

      cy.get('input[name="username"]').clear().type('admin')
      cy.get('input[name="password"]').clear().type('111111')
      cy.get('button[type="primary"]').click()

      // Check loading state
      cy.get('button[type="primary"]').should('have.class', 'is-loading')
    })

    it('should login with editor account', () => {
      cy.intercept('POST', '/users/login', {
        statusCode: 200,
        body: {
          code: 20000,
          data: { accessToken: 'editor-token' }
        }
      }).as('loginRequest')

      cy.get('input[name="username"]').clear().type('editor')
      cy.get('input[name="password"]').clear().type('111111')
      cy.get('button[type="primary"]').click()

      cy.wait('@loginRequest')
      cy.url().should('include', '/dashboard')
    })
  })

  describe('Third Party Login', () => {
    it('should open third party login dialog', () => {
      cy.get('.thirdparty-button').click()
      cy.get('.el-dialog').should('be.visible')
      cy.get('.el-dialog__title').should('contain', '第三方登录')
    })

    it('should close third party login dialog', () => {
      cy.get('.thirdparty-button').click()
      cy.get('.el-dialog').should('be.visible')
      
      // Close dialog
      cy.get('.el-dialog__headerbtn').click()
      cy.get('.el-dialog').should('not.be.visible')
    })
  })

  describe('Language Selection', () => {
    it('should have language selector', () => {
      cy.get('.set-language').should('be.visible')
    })

    it('should change language when selector is clicked', () => {
      cy.get('.set-language').click()
      cy.get('.el-dropdown-menu').should('be.visible')
    })
  })

  describe('Redirect Handling', () => {
    it('should redirect to original page after login', () => {
      // Visit login with redirect parameter
      cy.visit('/login?redirect=/profile')

      cy.intercept('POST', '/users/login', {
        statusCode: 200,
        body: {
          code: 20000,
          data: { accessToken: 'test-token' }
        }
      }).as('loginRequest')

      cy.get('input[name="username"]').clear().type('admin')
      cy.get('input[name="password"]').clear().type('111111')
      cy.get('button[type="primary"]').click()

      cy.wait('@loginRequest')
      cy.url().should('include', '/profile')
    })
  })
})
