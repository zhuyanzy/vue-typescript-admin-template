import faker from 'faker'
import { Response, Request } from 'express'
import { IEmployeeData } from '../src/api/types'

const employeeList: IEmployeeData[] = []
const employeeCount = 50
const departments = ['技术部', '市场部', '销售部', '人事部', '财务部', '运营部']
const positions = ['经理', '主管', '高级工程师', '工程师', '专员', '助理']

for (let i = 0; i < employeeCount; i++) {
  employeeList.push({
    id: i + 1,
    name: faker.name.findName(),
    position: positions[Math.floor(Math.random() * positions.length)],
    department: departments[Math.floor(Math.random() * departments.length)],
    email: faker.internet.email(),
    phone: faker.phone.phoneNumber(),
    status: Math.random() > 0.2 ? 'active' : 'inactive',
    joinDate: faker.date.past(5).toISOString().split('T')[0],
    avatar: faker.image.avatar(),
    address: faker.address.streetAddress(),
    introduction: faker.lorem.sentence(10)
  })
}

export const getEmployees = (req: Request, res: Response) => {
  const { name, department, status, page = 1, limit = 20 } = req.query

  let mockList = employeeList.filter(item => {
    if (name && item.name.toLowerCase().indexOf((name as string).toLowerCase()) < 0) return false
    if (department && item.department !== department) return false
    if (status && item.status !== status) return false
    return true
  })

  const pageList = mockList.filter((item, index) => index < (limit as number) * (page as number) && index >= (limit as number) * ((page as number) - 1))

  return res.json({
    code: 20000,
    data: {
      total: mockList.length,
      items: pageList
    }
  })
}

export const getEmployee = (req: Request, res: Response) => {
  const { id } = req.params
  const employee = employeeList.find(item => item.id === parseInt(id))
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
  const { employee } = req.body
  const newEmployee: IEmployeeData = {
    ...employee,
    id: employeeList.length + 1
  }
  employeeList.push(newEmployee)
  return res.json({
    code: 20000,
    data: {
      employee: newEmployee
    }
  })
}

export const updateEmployee = (req: Request, res: Response) => {
  const { id } = req.params
  const { employee } = req.body
  const index = employeeList.findIndex(item => item.id === parseInt(id))
  if (index >= 0) {
    employeeList[index] = {
      ...employeeList[index],
      ...employee,
      id: parseInt(id)
    }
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
  const index = employeeList.findIndex(item => item.id === parseInt(id))
  if (index >= 0) {
    employeeList.splice(index, 1)
    return res.json({
      code: 20000,
      message: 'Delete success'
    })
  }
  return res.status(400).json({
    code: 50004,
    message: 'Employee not found'
  })
}
