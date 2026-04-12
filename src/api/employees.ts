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
    data
  })

export const updateEmployee = (id: number, data: IEmployeeData) =>
  request({
    url: `/employees/${id}`,
    method: 'put',
    data
  })

export const deleteEmployee = (id: number) =>
  request({
    url: `/employees/${id}`,
    method: 'delete'
  })
