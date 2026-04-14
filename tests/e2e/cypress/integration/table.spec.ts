/// <reference types="cypress" />

/**
 * E2E Tests for Table Operations
 * Tests CRUD operations on tables including:
 * - List display
 * - Search and filter
 * - Pagination
 * - Create/Edit/Delete operations
 */

describe('Table Operations', () => {
  beforeEach(() => {
    cy.login('admin', '111111')
    cy.visit('/table/complex-table')
  })

  describe('Table Display', () => {
    it('should display table with data', () => {
      cy.get('.el-table').should('be.visible')
      cy.get('.el-table__body tr').should('have.length.at.least', 1)
    })

    it('should display table headers', () => {
      cy.get('.el-table__header th').should('be.visible')
    })

    it('should display pagination', () => {
      cy.get('.pagination-container').should('be.visible')
    })
  })

  describe('Search and Filter', () => {
    it('should filter by title', () => {
      // Type in search field
      cy.get('input[placeholder="Title"]').type('Test Article')
      
      // Click search button
      cy.get('.filter-container .el-button').contains('Search').click()
      
      // Table should update
      cy.get('.el-table__body').should('contain', 'Test Article')
    })

    it('should filter by type', () => {
      // Select type from dropdown
      cy.get('.filter-container .el-select').click()
      cy.get('.el-select-dropdown__item').first().click()
      
      // Click search
      cy.get('.filter-container .el-button').contains('Search').click()
      
      // Results should be filtered
      cy.get('.el-table__body').should('be.visible')
    })

    it('should clear filters', () => {
      // Apply filter
      cy.get('input[placeholder="Title"]').type('Test')
      cy.get('.filter-container .el-button').contains('Search').click()
      
      // Clear filter
      cy.get('.filter-container .el-button').contains('Clear').click()
      
      // Filter should be cleared
      cy.get('input[placeholder="Title"]').should('have.value', '')
    })
  })

  describe('Pagination', () => {
    it('should navigate to next page', () => {
      // Click next page
      cy.get('.el-pagination .btn-next').click()
      
      // Should be on page 2
      cy.get('.el-pagination .el-pager .active').should('contain', '2')
    })

    it('should change page size', () => {
      // Open page size dropdown
      cy.get('.el-pagination .el-select').click()
      
      // Select different size
      cy.get('.el-select-dropdown__item').contains('50').click()
      
      // Page size should change
      cy.get('.el-table__body tr').should('have.length.at.most', 50)
    })

    it('should navigate to specific page', () => {
      // Click on page number
      cy.get('.el-pagination .el-pager li').contains('3').click()
      
      // Should be on page 3
      cy.get('.el-pagination .el-pager .active').should('contain', '3')
    })
  })

  describe('Create Operation', () => {
    it('should open create dialog', () => {
      // Click create button
      cy.get('.filter-container .el-button').contains('Create').click()
      
      // Dialog should open
      cy.get('.el-dialog').should('be.visible')
      cy.get('.el-dialog__title').should('contain', 'Create')
    })

    it('should create new item', () => {
      // Open create dialog
      cy.get('.filter-container .el-button').contains('Create').click()
      
      // Fill form
      cy.get('.el-dialog input').first().type('New Article Title')
      cy.get('.el-dialog textarea').type('New article content')
      
      // Submit
      cy.intercept('POST', '/articles', {
        statusCode: 200,
        body: { code: 20000 }
      }).as('createRequest')
      
      cy.get('.el-dialog .el-button').contains('Confirm').click()
      
      cy.wait('@createRequest')
      
      // Should show success message
      cy.get('.el-message--success').should('be.visible')
    })

    it('should validate required fields', () => {
      // Open create dialog
      cy.get('.filter-container .el-button').contains('Create').click()
      
      // Try to submit without filling required fields
      cy.get('.el-dialog .el-button').contains('Confirm').click()
      
      // Should show validation errors
      cy.get('.el-form-item__error').should('be.visible')
    })

    it('should cancel create operation', () => {
      // Open create dialog
      cy.get('.filter-container .el-button').contains('Create').click()
      
      // Fill some data
      cy.get('.el-dialog input').first().type('Some Title')
      
      // Click cancel
      cy.get('.el-dialog .el-button').contains('Cancel').click()
      
      // Dialog should close
      cy.get('.el-dialog').should('not.be.visible')
    })
  })

  describe('Edit Operation', () => {
    it('should open edit dialog', () => {
      // Click edit button on first row
      cy.get('.el-table__body tr').first().find('.el-button').contains('Edit').click()
      
      // Dialog should open
      cy.get('.el-dialog').should('be.visible')
      cy.get('.el-dialog__title').should('contain', 'Edit')
    })

    it('should edit item', () => {
      // Open edit dialog
      cy.get('.el-table__body tr').first().find('.el-button').contains('Edit').click()
      
      // Clear and update field
      cy.get('.el-dialog input').first().clear().type('Updated Title')
      
      // Submit
      cy.intercept('PUT', '/articles/*', {
        statusCode: 200,
        body: { code: 20000 }
      }).as('updateRequest')
      
      cy.get('.el-dialog .el-button').contains('Confirm').click()
      
      cy.wait('@updateRequest')
      
      // Should show success message
      cy.get('.el-message--success').should('be.visible')
    })
  })

  describe('Delete Operation', () => {
    it('should show delete confirmation', () => {
      // Click delete button
      cy.get('.el-table__body tr').first().find('.el-button').contains('Delete').click()
      
      // Confirmation dialog should appear
      cy.get('.el-message-box').should('be.visible')
      cy.get('.el-message-box').should('contain', 'confirm')
    })

    it('should delete item after confirmation', () => {
      // Click delete
      cy.get('.el-table__body tr').first().find('.el-button').contains('Delete').click()
      
      // Confirm deletion
      cy.intercept('DELETE', '/articles/*', {
        statusCode: 200,
        body: { code: 20000 }
      }).as('deleteRequest')
      
      cy.get('.el-message-box').contains('OK').click()
      
      cy.wait('@deleteRequest')
      
      // Should show success message
      cy.get('.el-message--success').should('be.visible')
    })

    it('should cancel delete operation', () => {
      // Click delete
      cy.get('.el-table__body tr').first().find('.el-button').contains('Delete').click()
      
      // Cancel
      cy.get('.el-message-box').contains('Cancel').click()
      
      // Dialog should close
      cy.get('.el-message-box').should('not.exist')
    })
  })

  describe('Sorting', () => {
    it('should sort by column', () => {
      // Click on sortable column header
      cy.get('.el-table__header th').contains('Date').click()
      
      // Should show sort indicator
      cy.get('.el-table__header th').contains('Date').find('.caret-wrapper').should('be.visible')
    })

    it('should sort in descending order on second click', () => {
      // Click twice
      cy.get('.el-table__header th').contains('Date').click().click()
      
      // Should be descending
      cy.get('.el-table__header th').contains('Date').should('have.class', 'descending')
    })
  })

  describe('Export', () => {
    it('should export table data', () => {
      // Click export button
      cy.get('.filter-container .el-button').contains('Export').click()
      
      // Should trigger download (implementation dependent)
      cy.readFile('cypress/downloads/export.xlsx', { timeout: 10000 }).should('exist')
    })
  })
})
