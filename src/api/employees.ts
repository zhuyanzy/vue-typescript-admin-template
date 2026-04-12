import request from '@/utils/request'

export const getEmployees = (params: any) =>
  request({
    url: '/employees',
    method: 'get',
    params
  })

export const getEmployeeById = (id: number) =>
  request({
    url: `/employees/${id}`,
    method: 'get'
  })

export const createEmployee = (data: any) =>
  request({
    url: '/employees',
    method: 'post',
    data
  })

export const updateEmployee = (id: number, data: any) =>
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
