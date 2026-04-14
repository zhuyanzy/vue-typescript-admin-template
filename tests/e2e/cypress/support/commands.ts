/// <reference types="cypress" />

/**
 * Custom Cypress Commands
 * Extends Cypress with application-specific commands
 */

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Login with username and password
       * @example cy.login('admin', 'password')
       */
      login(username: string, password: string): Chainable<void>

      /**
       * Logout current user
       * @example cy.logout()
       */
      logout(): Chainable<void>

      /**
       * Navigate to specific menu item
       * @example cy.navigateTo('Table', 'Complex Table')
       */
      navigateTo(menu: string, submenu?: string): Chainable<void>

      /**
       * Wait for API call to complete
       * @example cy.waitForApi('getUsers')
       */
      waitForApi(alias: string): Chainable<void>

      /**
       * Check if element has specific class
       * @example cy.get('.sidebar').shouldHaveClass('open')
       */
      shouldHaveClass(className: string): Chainable<void>

      /**
       * Mock API response
       * @example cy.mockApi('GET', '/users', { users: [] })
       */
      mockApi(method: string, url: string, response: object): Chainable<void>
    }
  }
}

/**
 * Login command - Authenticates user and sets session
 */
Cypress.Commands.add('login', (username: string, password: string) => {
  // Intercept login request
  cy.intercept('POST', '/users/login', {
    statusCode: 200,
    body: {
      code: 20000,
      data: {
        accessToken: `test-token-${username}`
      }
    }
  }).as('loginRequest')

  // Intercept user info request
  cy.intercept('POST', '/users/info', {
    statusCode: 200,
    body: {
      code: 20000,
      data: {
        user: {
          roles: username === 'admin' ? ['admin'] : ['editor'],
          name: username,
          avatar: '',
          introduction: '',
          email: `${username}@example.com`
        }
      }
    }
  }).as('userInfoRequest')

  // Visit login page
  cy.visit('/login')

  // Fill credentials
  cy.get('input[name="username"]').clear().type(username)
  cy.get('input[name="password"]').clear().type(password)

  // Submit
  cy.get('button[type="primary"]').click()

  // Wait for requests
  cy.wait('@loginRequest')
  cy.wait('@userInfoRequest')

  // Verify redirect
  cy.url().should('include', '/dashboard')
})

/**
 * Logout command - Signs out current user
 */
Cypress.Commands.add('logout', () => {
  // Intercept logout request
  cy.intercept('POST', '/users/logout', {
    statusCode: 200,
    body: { code: 20000 }
  }).as('logoutRequest')

  // Open user menu
  cy.get('.avatar-container').click()

  // Click logout
  cy.get('.el-dropdown-menu').contains('Log Out').click()

  // Wait for request
  cy.wait('@logoutRequest')

  // Verify redirect
  cy.url().should('include', '/login')
})

/**
 * Navigate to menu item
 */
Cypress.Commands.add('navigateTo', (menu: string, submenu?: string) => {
  // Find and click main menu
  cy.get('.el-menu-item, .el-submenu__title').contains(menu).click()

  // If submenu provided, click it
  if (submenu) {
    cy.get('.el-menu-item').contains(submenu).click()
  }
})

/**
 * Wait for API call with loading state check
 */
Cypress.Commands.add('waitForApi', (alias: string) => {
  // Check if loading indicator exists
  cy.get('.el-loading-mask, .el-button.is-loading').should('exist')
  
  // Wait for API
  cy.wait(alias)
  
  // Loading should be gone
  cy.get('.el-loading-mask, .el-button.is-loading').should('not.exist')
})

/**
 * Custom assertion for class check
 */
Cypress.Commands.add('shouldHaveClass', { prevSubject: 'element' }, (subject, className: string) => {
  cy.wrap(subject).should('have.class', className)
})

/**
 * Mock API endpoint
 */
Cypress.Commands.add('mockApi', (method: string, url: string, response: object) => {
  cy.intercept(method, url, {
    statusCode: 200,
    body: {
      code: 20000,
      data: response
    }
  }).as(`mock${method}${url.replace(/\//g, '')}`)
})

/**
 * Preserve cookies between tests
 */
beforeEach(() => {
  // Preserve authentication cookies
  Cypress.Cookies.preserveOnce('vue_typescript_admin_access_token', 'sidebar_status')
})

/**
 * Global error handling
 */
Cypress.on('uncaught:exception', (err, runnable) => {
  // Log error but don't fail test
  console.error('Uncaught exception:', err.message)
  return false
})
