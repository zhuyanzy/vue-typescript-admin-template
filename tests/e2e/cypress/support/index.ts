/// <reference types="cypress" />

/**
 * Cypress Support File
 * 
 * This file is loaded before all test files.
 * Use it to configure global behavior and imports.
 */

// Import custom commands
import './commands'

// Import additional Cypress plugins here
// import '@cypress/code-coverage/support'

/**
 * Global before hook - runs once before all tests
 */
before(() => {
  // Perform any global setup
  cy.log('Starting test suite...')
})

/**
 * Global beforeEach hook - runs before each test
 */
beforeEach(() => {
  // Reset application state
  cy.clearLocalStorage()
  cy.clearCookies()
  
  // Set default viewport
  cy.viewport(1280, 720)
})

/**
 * Global afterEach hook - runs after each test
 */
afterEach(() => {
  // Clean up after each test
  cy.log('Test completed')
})

/**
 * Global after hook - runs once after all tests
 */
after(() => {
  // Perform any global cleanup
  cy.log('Test suite completed')
})

/**
 * Handle uncaught exceptions
 */
Cypress.on('uncaught:exception', (err: Error) => {
  // Prevent Cypress from failing the test on uncaught exceptions
  // that are not related to our application
  if (err.message.includes('ResizeObserver')) {
    return false
  }
  return true
})

/**
 * Log all API requests for debugging
 */
Cypress.on('log:added', (options) => {
  if (options.instrument === 'command' && options.name === 'request') {
    console.log('API Request:', options.message)
  }
})

/**
 * Configure Cypress to preserve cookies between tests
 */
Cypress.Cookies.defaults({
  preserve: ['vue_typescript_admin_access_token', 'sidebar_status', 'language', 'size']
})
