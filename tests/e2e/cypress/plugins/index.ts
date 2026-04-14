/// <reference types="cypress" />

/**
 * Cypress Plugins Configuration
 * 
 * This file configures plugins and environment settings for Cypress E2E tests.
 */

import { startDevServer } from '@cypress/vite-dev-server'

/**
 * @type {Cypress.PluginConfig}
 */
export default (on: Cypress.PluginEvents, config: Cypress.PluginConfigOptions) => {
  // Configure code coverage
  on('task', {
    log(message: string) {
      console.log(message)
      return null
    },
    table(message: unknown) {
      console.table(message)
      return null
    }
  })

  // Configure browser launch options
  on('before:browser:launch', (browser, launchOptions) => {
    if (browser.name === 'chrome' && browser.isHeadless) {
      // Enable GPU and disable sandbox for headless Chrome
      launchOptions.args.push('--disable-gpu')
      launchOptions.args.push('--no-sandbox')
      launchOptions.args.push('--disable-dev-shm-usage')
    }
    return launchOptions
  })

  // Configure environment variables
  config.env = {
    ...config.env,
    apiUrl: process.env.VUE_APP_BASE_API || 'http://localhost:3000',
    coverage: process.env.CYPRESS_COVERAGE || false
  }

  // Configure viewport
  config.viewportWidth = 1280
  config.viewportHeight = 720

  // Configure timeouts
  config.defaultCommandTimeout = 10000
  config.requestTimeout = 10000
  config.responseTimeout = 10000

  // Configure retries
  config.retries = {
    runMode: 2,
    openMode: 0
  }

  // Configure screenshots and videos
  config.screenshotOnRunFailure = true
  config.video = false
  config.videoUploadOnPasses = false

  // Configure test files
  config.testFiles = '**/*.spec.ts'
  config.integrationFolder = 'tests/e2e/cypress/integration'
  config.supportFile = 'tests/e2e/cypress/support/index.ts'
  config.fixturesFolder = 'tests/e2e/cypress/fixtures'

  return config
}
