import request from '@/utils/request'
import { IEmployeeData } from './types'

export const getEmployees = (params: any) =>
  request({
    url: '/employees',
    method: 'get',
    params
  })

export const getEmployee = (id: number) =>
  request({
    url: `/employees/${id}`,
    method: 'get'
  })

export const createEmployee = (data: IEmployeeData) =>
  request({
    url: '/employees',
    method: 'post',
    data: {
      employee: data
    }
  })

export const updateEmployee = (id: number, data: IEmployeeData) =>
  request({
    url: `/employees/${id}`,
    method: 'put',
    data: {
      employee: data
    }
  })

export const deleteEmployee = (id: number) =>
  request({
    url: `/employees/${id}`,
    method: 'delete'
  })

export const defaultEmployeeData: IEmployeeData = {
  id: 0,
  name: '',
  position: '',
  department: '',
  email: '',
  phone: '',
  status: 'active',
  joinDate: '',
  avatar: '',
  address: '',
  introduction: ''
}
