import faker from 'faker'
import { Response, Request } from 'express'
import { IEmployeeData } from '../src/api/types'

const departmentOptions = ['技术部', '产品部', '设计部', '市场部', '运营部', '人事部', '财务部']
const positionOptions = ['工程师', '产品经理', '设计师', '市场专员', '运营专员', '人事专员', '财务专员']
const statusOptions = ['在职', '离职', '休假']

const employeeList: IEmployeeData[] = []

const employeeCount = 50

for (let i = 0; i < employeeCount; i++) {
  const department = departmentOptions[Math.floor(Math.random() * departmentOptions.length)]
  employeeList.push({
    id: i + 1,
    name: faker.name.findName(),
    employeeId: 'EMP' + String(i + 1001).padStart(6, '0'),
    department: department,
    position: positionOptions[departmentOptions.indexOf(department)] || '员工',
    email: faker.internet.email(),
    phone: faker.phone.phoneNumber('1##########'),
    status: statusOptions[Math.floor(Math.random() * statusOptions.length)],
    joinDate: faker.date.past(5).toISOString().split('T')[0],
    avatar: faker.image.avatar(),
    introduction: faker.lorem.sentence(10)
  })
}

export const getEmployees = (req: Request, res: Response) => {
  const { name, department, status, page = 1, limit = 20 } = req.query
  let filteredList = employeeList

  if (name) {
    filteredList = filteredList.filter(employee =>
      employee.name.toLowerCase().includes((name as string).toLowerCase())
    )
  }

  if (department) {
    filteredList = filteredList.filter(employee => employee.department === department)
  }

  if (status) {
    filteredList = filteredList.filter(employee => employee.status === status)
  }

  const pageInt = parseInt(page as string)
  const limitInt = parseInt(limit as string)
  const start = (pageInt - 1) * limitInt
  const end = start + limitInt
  const paginatedList = filteredList.slice(start, end)

  return res.json({
    code: 20000,
    data: {
      items: paginatedList,
      total: filteredList.length
    }
  })
}

export const getEmployee = (req: Request, res: Response) => {
  const { id } = req.params
  const employee = employeeList.find(e => e.id === parseInt(id))
  if (employee) {
    return res.json({
      code: 20000,
      data: {
        employee
      }
    })
  }
  return res.status(400).json({
    code: 50004,
    message: 'Employee not found'
  })
}

export const createEmployee = (req: Request, res: Response) => {
  const employeeData = req.body
  const newId = Math.max(...employeeList.map(e => e.id)) + 1
  const newEmployee: IEmployeeData = {
    ...employeeData,
    id: newId,
    avatar: faker.image.avatar()
  }
  employeeList.unshift(newEmployee)
  return res.json({
    code: 20000,
    data: {
      employee: newEmployee
    }
  })
}

export const updateEmployee = (req: Request, res: Response) => {
  const { id } = req.params
  const employeeData = req.body
  const index = employeeList.findIndex(e => e.id === parseInt(id))
  if (index !== -1) {
    employeeList[index] = { ...employeeList[index], ...employeeData }
    return res.json({
      code: 20000,
      data: {
        employee: employeeList[index]
      }
    })
  }
  return res.status(400).json({
    code: 50004,
    message: 'Employee not found'
  })
}

export const deleteEmployee = (req: Request, res: Response) => {
  const { id } = req.params
  const index = employeeList.findIndex(e => e.id === parseInt(id))
  if (index !== -1) {
    employeeList.splice(index, 1)
    return res.json({
      code: 20000
    })
  }
  return res.status(400).json({
    code: 50004,
    message: 'Employee not found'
  })
}
