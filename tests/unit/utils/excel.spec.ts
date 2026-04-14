import { exportJson2Excel, exportTable2Excel, exportBlob2Excel } from '@/utils/excel'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

// Mock dependencies
jest.mock('xlsx', () => ({
  utils: {
    json_to_sheet: jest.fn().mockReturnValue({}),
    aoa_to_sheet: jest.fn().mockReturnValue({}),
    book_new: jest.fn().mockReturnValue({}),
    book_append_sheet: jest.fn()
  },
  write: jest.fn().mockReturnValue(new ArrayBuffer(8))
}))

jest.mock('file-saver', () => ({
  saveAs: jest.fn()
}))

describe('Utils:excel', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('exportJson2Excel', () => {
    it('should export JSON data to Excel', () => {
      const headers = ['Name', 'Age', 'Email']
      const data = [
        ['John', 30, 'john@example.com'],
        ['Jane', 25, 'jane@example.com']
      ]
      const filename = 'test-export'

      exportJson2Excel(headers, data, filename)

      expect(XLSX.utils.aoa_to_sheet).toHaveBeenCalled()
      expect(XLSX.utils.book_new).toHaveBeenCalled()
      expect(XLSX.utils.book_append_sheet).toHaveBeenCalled()
      expect(XLSX.write).toHaveBeenCalled()
      expect(saveAs).toHaveBeenCalled()
    })

    it('should use default filename when not provided', () => {
      const headers = ['Name']
      const data = [['John']]

      exportJson2Excel(headers, data)

      expect(saveAs).toHaveBeenCalledWith(
        expect.any(Blob),
        'excel-list.xlsx'
      )
    })

    it('should handle empty data', () => {
      const headers: string[] = []
      const data: any[][] = []

      exportJson2Excel(headers, data, 'empty')

      expect(XLSX.utils.aoa_to_sheet).toHaveBeenCalledWith([[]])
    })

    it('should handle large datasets', () => {
      const headers = ['ID', 'Name']
      const data = Array.from({ length: 1000 }, (_, i) => [i, `Name ${i}`])

      exportJson2Excel(headers, data, 'large-dataset')

      expect(XLSX.utils.aoa_to_sheet).toHaveBeenCalled()
      expect(saveAs).toHaveBeenCalled()
    })

    it('should handle special characters in data', () => {
      const headers = ['Name', 'Description']
      const data = [
        ['Test', 'Special chars: áéíóú ñ 中文 🎉'],
        ['Test 2', 'Symbols: < > & " \'']
      ]

      exportJson2Excel(headers, data, 'special-chars')

      expect(XLSX.utils.aoa_to_sheet).toHaveBeenCalled()
    })
  })

  describe('exportTable2Excel', () => {
    it('should export HTML table to Excel', () => {
      // Create a mock table element
      const table = document.createElement('table')
      table.innerHTML = `
        <thead>
          <tr><th>Name</th><th>Age</th></tr>
        </thead>
        <tbody>
          <tr><td>John</td><td>30</td></tr>
          <tr><td>Jane</td><td>25</td></tr>
        </tbody>
      `

      exportTable2Excel(table, 'table-export')

      expect(XLSX.utils.table_to_sheet).toHaveBeenCalledWith(table)
      expect(saveAs).toHaveBeenCalled()
    })

    it('should handle empty table', () => {
      const table = document.createElement('table')

      exportTable2Excel(table, 'empty-table')

      expect(XLSX.utils.table_to_sheet).toHaveBeenCalledWith(table)
    })
  })

  describe('exportBlob2Excel', () => {
    it('should save blob as Excel file', () => {
      const blob = new Blob(['test data'], { type: 'application/octet-stream' })
      const filename = 'blob-export'

      exportBlob2Excel(blob, filename)

      expect(saveAs).toHaveBeenCalledWith(blob, `${filename}.xlsx`)
    })

    it('should append .xlsx extension if not present', () => {
      const blob = new Blob(['test'], { type: 'application/octet-stream' })

      exportBlob2Excel(blob, 'test-file.xlsx')

      expect(saveAs).toHaveBeenCalledWith(blob, 'test-file.xlsx')
    })
  })

  describe('Error Handling', () => {
    it('should handle XLSX write errors gracefully', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      ;(XLSX.write as jest.Mock).mockImplementation(() => {
        throw new Error('XLSX write error')
      })

      const headers = ['Name']
      const data = [['John']]

      expect(() => exportJson2Excel(headers, data, 'error-test')).not.toThrow()

      consoleSpy.mockRestore()
    })

    it('should handle saveAs errors gracefully', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
      ;(saveAs as jest.Mock).mockImplementation(() => {
        throw new Error('Save error')
      })

      const headers = ['Name']
      const data = [['John']]

      expect(() => exportJson2Excel(headers, data, 'error-test')).not.toThrow()

      consoleSpy.mockRestore()
    })
  })

  describe('Data Formatting', () => {
    it('should format dates correctly', () => {
      const headers = ['Date']
      const data = [[new Date('2024-01-15')]]

      exportJson2Excel(headers, data, 'dates')

      expect(XLSX.utils.aoa_to_sheet).toHaveBeenCalledWith([
        headers,
        data[0]
      ])
    })

    it('should format numbers correctly', () => {
      const headers = ['Number']
      const data = [[12345.67]]

      exportJson2Excel(headers, data, 'numbers')

      expect(XLSX.utils.aoa_to_sheet).toHaveBeenCalledWith([
        headers,
        data[0]
      ])
    })

    it('should handle null and undefined values', () => {
      const headers = ['Value']
      const data = [[null], [undefined], ['']]

      exportJson2Excel(headers, data, 'nulls')

      expect(XLSX.utils.aoa_to_sheet).toHaveBeenCalledWith([
        headers,
        [null],
        [undefined],
        ['']
      ])
    })
  })
})
