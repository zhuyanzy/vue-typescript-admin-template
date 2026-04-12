import { RouteConfig } from 'vue-router'
import Layout from '@/layout/index.vue'

const personnelRoutes: RouteConfig = {
  path: '/personnel',
  component: Layout,
  redirect: '/personnel/employee-list',
  name: 'Personnel',
  meta: {
    title: 'personnel',
    icon: 'peoples'
  },
  children: [
    {
      path: 'employee-list',
      component: () => import(/* webpackChunkName: "employee-list" */ '@/views/personnel/employee-list.vue'),
      name: 'EmployeeList',
      meta: { title: 'employeeList' }
    }
  ]
}

export default personnelRoutes
