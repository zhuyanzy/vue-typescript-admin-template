<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.name"
        placeholder="姓名"
        style="width: 200px;"
        class="filter-item"
        @keyup.enter.native="handleFilter"
      />
      <el-select
        v-model="listQuery.department"
        placeholder="部门"
        clearable
        style="width: 150px"
        class="filter-item"
      >
        <el-option
          v-for="item in departmentOptions"
          :key="item"
          :label="item"
          :value="item"
        />
      </el-select>
      <el-select
        v-model="listQuery.status"
        placeholder="状态"
        clearable
        style="width: 120px"
        class="filter-item"
      >
        <el-option
          v-for="item in statusOptions"
          :key="item"
          :label="item"
          :value="item"
        />
      </el-select>
      <el-button
        class="filter-item"
        type="primary"
        icon="el-icon-search"
        @click="handleFilter"
      >
        搜索
      </el-button>
      <el-button
        class="filter-item"
        style="margin-left: 10px;"
        type="primary"
        icon="el-icon-edit"
        @click="handleCreate"
      >
        添加
      </el-button>
    </div>

    <el-table
      v-loading="listLoading"
      :data="list"
      border
      fit
      highlight-current-row
      style="width: 100%;"
    >
      <el-table-column
        label="工号"
        prop="employeeId"
        align="center"
        width="120"
      >
        <template slot-scope="{row}">
          <span>{{ row.employeeId }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="姓名"
        min-width="120"
        align="center"
      >
        <template slot-scope="{row}">
          <span
            class="link-type"
            @click="handleShowDetail(row)"
          >{{ row.name }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="部门"
        width="150"
        align="center"
      >
        <template slot-scope="{row}">
          <span>{{ row.department }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="职位"
        width="150"
        align="center"
      >
        <template slot-scope="{row}">
          <span>{{ row.position }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="邮箱"
        width="200"
        align="center"
      >
        <template slot-scope="{row}">
          <span>{{ row.email }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="电话"
        width="150"
        align="center"
      >
        <template slot-scope="{row}">
          <span>{{ row.phone }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="状态"
        class-name="status-col"
        width="100"
        align="center"
      >
        <template slot-scope="{row}">
          <el-tag :type="row.status | statusFilter">
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="入职日期"
        width="120"
        align="center"
      >
        <template slot-scope="{row}">
          <span>{{ row.joinDate }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        align="center"
        width="200"
        class-name="fixed-width"
      >
        <template slot-scope="{row, $index}">
          <el-button
            type="primary"
            size="mini"
            @click="handleUpdate(row)"
          >
            编辑
          </el-button>
          <el-button
            size="mini"
            type="info"
            @click="handleShowDetail(row)"
          >
            详情
          </el-button>
          <el-button
            size="mini"
            type="danger"
            @click="handleDelete(row, $index)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="listQuery.page"
      :limit.sync="listQuery.limit"
      @pagination="getList"
    />

    <el-dialog
      :title="textMap[dialogStatus]"
      :visible.sync="dialogFormVisible"
      width="600px"
    >
      <el-form
        ref="dataForm"
        :rules="rules"
        :model="tempEmployeeData"
        label-position="right"
        label-width="100px"
        style="width: 450px; margin-left:30px;"
      >
        <el-form-item
          label="工号"
          prop="employeeId"
        >
          <el-input v-model="tempEmployeeData.employeeId" />
        </el-form-item>
        <el-form-item
          label="姓名"
          prop="name"
        >
          <el-input v-model="tempEmployeeData.name" />
        </el-form-item>
        <el-form-item
          label="部门"
          prop="department"
        >
          <el-select
            v-model="tempEmployeeData.department"
            class="filter-item"
            placeholder="请选择部门"
            style="width: 100%"
          >
            <el-option
              v-for="item in departmentOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="职位"
          prop="position"
        >
          <el-input v-model="tempEmployeeData.position" />
        </el-form-item>
        <el-form-item
          label="邮箱"
          prop="email"
        >
          <el-input v-model="tempEmployeeData.email" />
        </el-form-item>
        <el-form-item
          label="电话"
          prop="phone"
        >
          <el-input v-model="tempEmployeeData.phone" />
        </el-form-item>
        <el-form-item
          label="状态"
          prop="status"
        >
          <el-select
            v-model="tempEmployeeData.status"
            class="filter-item"
            placeholder="请选择状态"
            style="width: 100%"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="入职日期"
          prop="joinDate"
        >
          <el-date-picker
            v-model="tempEmployeeData.joinDate"
            type="date"
            placeholder="选择日期"
            value-format="yyyy-MM-dd"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="简介">
          <el-input
            v-model="tempEmployeeData.introduction"
            :autosize="{minRows: 2, maxRows: 4}"
            type="textarea"
            placeholder="请输入简介"
          />
        </el-form-item>
      </el-form>
      <div
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="dialogFormVisible = false">
          取消
        </el-button>
        <el-button
          type="primary"
          @click="dialogStatus==='create'?createData():updateData()"
        >
          确定
        </el-button>
      </div>
    </el-dialog>

    <el-dialog
      title="员工详情"
      :visible.sync="dialogDetailVisible"
      width="500px"
    >
      <el-descriptions
        :column="1"
        border
      >
        <el-descriptions-item label="工号">
          {{ currentEmployee.employeeId }}
        </el-descriptions-item>
        <el-descriptions-item label="姓名">
          {{ currentEmployee.name }}
        </el-descriptions-item>
        <el-descriptions-item label="部门">
          {{ currentEmployee.department }}
        </el-descriptions-item>
        <el-descriptions-item label="职位">
          {{ currentEmployee.position }}
        </el-descriptions-item>
        <el-descriptions-item label="邮箱">
          {{ currentEmployee.email }}
        </el-descriptions-item>
        <el-descriptions-item label="电话">
          {{ currentEmployee.phone }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentEmployee.status | statusFilter">
            {{ currentEmployee.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="入职日期">
          {{ currentEmployee.joinDate }}
        </el-descriptions-item>
        <el-descriptions-item label="简介">
          {{ currentEmployee.introduction || '暂无' }}
        </el-descriptions-item>
      </el-descriptions>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button
          type="primary"
          @click="dialogDetailVisible = false"
        >确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator'
import { Form } from 'element-ui'
import { cloneDeep } from 'lodash'
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from '@/api/employees'
import { IEmployeeData } from '@/api/types'
import Pagination from '@/components/Pagination/index.vue'

const departmentOptions = [
  '技术部',
  '产品部',
  '设计部',
  '市场部',
  '运营部',
  '人事部',
  '财务部'
]

const statusOptions = ['在职', '离职', '休假']

const defaultEmployeeData: IEmployeeData = {
  id: 0,
  name: '',
  employeeId: '',
  department: '',
  position: '',
  email: '',
  phone: '',
  status: '在职',
  joinDate: '',
  avatar: '',
  introduction: ''
}

@Component({
  name: 'EmployeeList',
  components: {
    Pagination
  },
  filters: {
    statusFilter: (status: string) => {
      const statusMap: { [key: string]: string } = {
        在职: 'success',
        离职: 'danger',
        休假: 'warning'
      }
      return statusMap[status]
    }
  }
})
export default class extends Vue {
  private list: IEmployeeData[] = []
  private total = 0
  private listLoading = true
  private listQuery = {
    page: 1,
    limit: 20,
    name: undefined,
    department: undefined,
    status: undefined
  }

  private departmentOptions = departmentOptions
  private statusOptions = statusOptions
  private dialogFormVisible = false
  private dialogDetailVisible = false
  private dialogStatus = ''
  private textMap = {
    update: '编辑员工',
    create: '添加员工'
  }

  private rules = {
    employeeId: [{ required: true, message: '工号必填', trigger: 'blur' }],
    name: [{ required: true, message: '姓名必填', trigger: 'blur' }],
    department: [{ required: true, message: '部门必填', trigger: 'change' }],
    position: [{ required: true, message: '职位必填', trigger: 'blur' }],
    email: [
      { required: true, message: '邮箱必填', trigger: 'blur' },
      { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
    ],
    phone: [{ required: true, message: '电话必填', trigger: 'blur' }],
    status: [{ required: true, message: '状态必填', trigger: 'change' }],
    joinDate: [{ required: true, message: '入职日期必填', trigger: 'change' }]
  }

  private tempEmployeeData = cloneDeep(defaultEmployeeData)
  private currentEmployee = cloneDeep(defaultEmployeeData)

  created() {
    this.getList()
  }

  private async getList() {
    this.listLoading = true
    const { data } = await getEmployees(this.listQuery)
    this.list = data.items
    this.total = data.total
    setTimeout(() => {
      this.listLoading = false
    }, 0.5 * 1000)
  }

  private handleFilter() {
    this.listQuery.page = 1
    this.getList()
  }

  private resetTempEmployeeData() {
    this.tempEmployeeData = cloneDeep(defaultEmployeeData)
  }

  private handleCreate() {
    this.resetTempEmployeeData()
    this.dialogStatus = 'create'
    this.dialogFormVisible = true
    this.$nextTick(() => {
      (this.$refs.dataForm as Form).clearValidate()
    })
  }

  private createData() {
    (this.$refs.dataForm as Form).validate(async(valid) => {
      if (valid) {
        const employeeData = this.tempEmployeeData
        const { data } = await createEmployee(employeeData)
        this.list.unshift(data.employee)
        this.dialogFormVisible = false
        this.$notify({
          title: '成功',
          message: '添加成功',
          type: 'success',
          duration: 2000
        })
      }
    })
  }

  private handleUpdate(row: any) {
    this.tempEmployeeData = Object.assign({}, row)
    this.dialogStatus = 'update'
    this.dialogFormVisible = true
    this.$nextTick(() => {
      (this.$refs.dataForm as Form).clearValidate()
    })
  }

  private updateData() {
    (this.$refs.dataForm as Form).validate(async(valid) => {
      if (valid) {
        const tempData = Object.assign({}, this.tempEmployeeData)
        const { data } = await updateEmployee(tempData.id, tempData)
        const index = this.list.findIndex(v => v.id === data.employee.id)
        this.list.splice(index, 1, data.employee)
        this.dialogFormVisible = false
        this.$notify({
          title: '成功',
          message: '更新成功',
          type: 'success',
          duration: 2000
        })
      }
    })
  }

  private handleDelete(row: any, index: number) {
    this.$confirm('确定要删除该员工吗?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async() => {
      await deleteEmployee(row.id)
      this.list.splice(index, 1)
      this.$notify({
        title: '成功',
        message: '删除成功',
        type: 'success',
        duration: 2000
      })
    }).catch(() => {
      this.$message({
        type: 'info',
        message: '已取消删除'
      })
    })
  }

  private handleShowDetail(row: any) {
    this.currentEmployee = Object.assign({}, row)
    this.dialogDetailVisible = true
  }
}
</script>

<style lang="scss" scoped>
.link-type {
  color: #409EFF;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}
</style>
