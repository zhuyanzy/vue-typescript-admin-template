import faker from 'faker'
import { Response, Request } from 'express'
import { IEmployeeData } from '../src/api/types'

const departments = ['技术部', '产品部', '市场部', '人事部', '财务部', '运营部']
const positions = ['工程师', '经理', '主管', '专员', '总监', '实习生']
const genders = ['男', '女']
const statuses = ['在职', '离职', '休假']

const employeeList: IEmployeeData[] = []
const employeeCount = 50

for (let i = 1; i <= employeeCount; i++) {
  employeeList.push({
    id: i,
    name: faker.name.findName(),
    gender: genders[Math.floor(Math.random() * genders.length)],
    department: departments[Math.floor(Math.random() * departments.length)],
    position: positions[Math.floor(Math.random() * positions.length)],
    phone: faker.phone.phoneNumber(),
    email: faker.internet.email(),
    joinDate: faker.date.past(5).getTime(),
    status: statuses[Math.floor(Math.random() * statuses.length)],
    avatar: faker.image.avatar(),
    address: faker.address.streetAddress(),
    remark: faker.lorem.sentence(10)
  })
}

export const getEmployees = (req: Request, res: Response) => {
  const { page = 1, limit = 20, name = '', department = '' } = req.query
  const pageNum = parseInt(page as string)
  const pageSize = parseInt(limit as string)

  const filteredList = employeeList.filter(emp => {
    const matchName = !name || emp.name.toLowerCase().includes((name as string).toLowerCase())
    const matchDepartment = !department || emp.department === department
    return matchName && matchDepartment
  })

  const total = filteredList.length
  const start = (pageNum - 1) * pageSize
  const end = start + pageSize
  const list = filteredList.slice(start, end)

  return res.json({
    code: 20000,
    data: {
      items: list,
      total
    }
  })
}

export const getEmployeeById = (req: Request, res: Response) => {
  const { id } = req.params
  const employee = employeeList.find(emp => emp.id === parseInt(id))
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
    message: '员工不存在'
  })
}

export const createEmployee = (req: Request, res: Response) => {
  const newEmployee: IEmployeeData = {
    id: employeeList.length + 1,
    ...req.body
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
  const index = employeeList.findIndex(emp => emp.id === parseInt(id))
  if (index > -1) {
    employeeList[index] = {
      ...employeeList[index],
      ...req.body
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
    message: '员工不存在'
  })
}

export const deleteEmployee = (req: Request, res: Response) => {
  const { id } = req.params
  const index = employeeList.findIndex(emp => emp.id === parseInt(id))
  if (index > -1) {
    employeeList.splice(index, 1)
    return res.json({
      code: 20000
    })
  }
  return res.status(400).json({
    code: 50004,
    message: '员工不存在'
  })
}
