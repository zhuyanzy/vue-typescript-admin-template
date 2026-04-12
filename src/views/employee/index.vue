<template>
  <div class="app-container">
    <el-form
      :model="listQuery"
      ref="searchForm"
      :inline="true"
      class="demo-table-expand"
    >
      <el-form-item label="员工姓名">
        <el-input
          v-model="listQuery.name"
          placeholder="请输入员工姓名"
          clearable
          style="width: 200px"
          @keyup.enter.native="getList"
        />
      </el-form-item>
      <el-form-item label="所属部门">
        <el-select
          v-model="listQuery.department"
          placeholder="请选择部门"
          clearable
          style="width: 200px"
        >
          <el-option
            v-for="dept in departments"
            :key="dept"
            :label="dept"
            :value="dept"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          @click="getList"
        >
          搜索
        </el-button>
        <el-button icon="el-icon-refresh" @click="resetQuery">
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <el-button
      type="primary"
      icon="el-icon-plus"
      class="filter-item"
      @click="handleAdd"
    >
      添加员工
    </el-button>

    <el-table
      v-loading="listLoading"
      :data="list"
      border
      fit
      highlight-current-row
      style="width: 100%"
    >
      <el-table-column align="center" label="ID" width="80">
        <template slot-scope="{row}">
          <span>{{ row.id }}</span>
        </template>
      </el-table-column>

      <el-table-column align="center" label="头像" width="80">
        <template slot-scope="{row}">
          <el-avatar :src="row.avatar" size="small" />
        </template>
      </el-table-column>

      <el-table-column align="center" label="姓名" width="120">
        <template slot-scope="{row}">
          <el-button type="text" @click="handleView(row)">
            {{ row.name }}
          </el-button>
        </template>
      </el-table-column>

      <el-table-column align="center" label="性别" width="80">
        <template slot-scope="{row}">
          <span>{{ row.gender }}</span>
        </template>
      </el-table-column>

      <el-table-column align="center" label="部门" width="120">
        <template slot-scope="{row}">
          <el-tag size="small">{{ row.department }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column align="center" label="职位" width="120">
        <template slot-scope="{row}">
          <span>{{ row.position }}</span>
        </template>
      </el-table-column>

      <el-table-column align="center" label="手机号" width="150">
        <template slot-scope="{row}">
          <span>{{ row.phone }}</span>
        </template>
      </el-table-column>

      <el-table-column align="center" label="入职日期" width="150">
        <template slot-scope="{row}">
          <span>{{ row.joinDate | parseTime('{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>

      <el-table-column align="center" label="状态" width="100">
        <template slot-scope="{row}">
          <el-tag
            :type="row.status === '在职' ? 'success' : row.status === '离职' ? 'danger' : 'warning'"
            size="small"
          >
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column
        align="center"
        label="操作"
        width="200"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="{row, $index}">
          <el-button
            type="primary"
            size="mini"
            icon="el-icon-edit"
            @click="handleEdit(row)"
          >
            编辑
          </el-button>
          <el-button
            size="mini"
            type="danger"
            icon="el-icon-delete"
            @click="handleDelete(row, $index)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="listQuery.page"
      :limit.sync="listQuery.limit"
      @pagination="getList"
    />

    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="dataForm"
        :model="temp"
        label-position="left"
        label-width="90px"
        style="width: 600px; margin-left: 50px"
      >
        <el-form-item label="姓名" prop="name">
          <el-input v-model="temp.name" placeholder="请输入员工姓名" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="temp.gender">
            <el-radio label="男">男</el-radio>
            <el-radio label="女">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="部门" prop="department">
          <el-select v-model="temp.department" placeholder="请选择部门">
            <el-option
              v-for="dept in departments"
              :key="dept"
              :label="dept"
              :value="dept"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="职位" prop="position">
          <el-select v-model="temp.position" placeholder="请选择职位">
            <el-option
              v-for="pos in positions"
              :key="pos"
              :label="pos"
              :value="pos"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="temp.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="temp.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="temp.status">
            <el-radio label="在职">在职</el-radio>
            <el-radio label="离职">离职</el-radio>
            <el-radio label="休假">休假</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="入职日期" prop="joinDate">
          <el-date-picker
            v-model="temp.joinDate"
            type="date"
            placeholder="选择日期"
            value-format="timestamp"
          />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="temp.address" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="temp.remark"
            type="textarea"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmDialog">确定</el-button>
      </span>
    </el-dialog>

    <el-dialog
      title="员工详情"
      :visible.sync="detailVisible"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        label-position="left"
        label-width="90px"
        style="width: 600px; margin-left: 50px"
      >
        <el-form-item label="ID">
          <span>{{ currentEmployee.id }}</span>
        </el-form-item>
        <el-form-item label="姓名">
          <span>{{ currentEmployee.name }}</span>
        </el-form-item>
        <el-form-item label="性别">
          <span>{{ currentEmployee.gender }}</span>
        </el-form-item>
        <el-form-item label="部门">
          <el-tag size="small">{{ currentEmployee.department }}</el-tag>
        </el-form-item>
        <el-form-item label="职位">
          <span>{{ currentEmployee.position }}</span>
        </el-form-item>
        <el-form-item label="手机号">
          <span>{{ currentEmployee.phone }}</span>
        </el-form-item>
        <el-form-item label="邮箱">
          <span>{{ currentEmployee.email }}</span>
        </el-form-item>
        <el-form-item label="状态">
          <el-tag
            :type="currentEmployee.status === '在职' ? 'success' : currentEmployee.status === '离职' ? 'danger' : 'warning'"
            size="small"
          >
            {{ currentEmployee.status }}
          </el-tag>
        </el-form-item>
        <el-form-item label="入职日期">
          <span>{{ currentEmployee.joinDate | parseTime('{y}-{m}-{d}') }}</span>
        </el-form-item>
        <el-form-item label="地址">
          <span>{{ currentEmployee.address }}</span>
        </el-form-item>
        <el-form-item label="备注">
          <span>{{ currentEmployee.remark }}</span>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="detailVisible = false">关闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator'
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from '@/api/employees'
import { IEmployeeData } from '@/api/types'
import Pagination from '@/components/Pagination/index.vue'

@Component({
  name: 'EmployeeList',
  components: {
    Pagination
  }
})
export default class extends Vue {
  private total = 0
  private list: IEmployeeData[] = []
  private listLoading = true
  private listQuery = {
    page: 1,
    limit: 20,
    name: '',
    department: ''
  }

  private dialogVisible = false
  private dialogTitle = ''
  private isEdit = false
  private detailVisible = false
  private currentEmployee: IEmployeeData = {
    id: 0,
    name: '',
    gender: '男',
    department: '',
    position: '',
    phone: '',
    email: '',
    joinDate: new Date().getTime(),
    status: '在职',
    avatar: '',
    address: '',
    remark: ''
  }

  private temp: IEmployeeData = {
    id: 0,
    name: '',
    gender: '男',
    department: '',
    position: '',
    phone: '',
    email: '',
    joinDate: new Date().getTime(),
    status: '在职',
    avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
    address: '',
    remark: ''
  }

  private departments = [
    '技术部',
    '产品部',
    '市场部',
    '人事部',
    '财务部',
    '运营部'
  ]

  private positions = [
    '工程师',
    '经理',
    '主管',
    '专员',
    '总监',
    '实习生'
  ]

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

  private resetQuery() {
    this.listQuery = {
      page: 1,
      limit: 20,
      name: '',
      department: ''
    }
    this.getList()
  }

  private handleAdd() {
    this.dialogTitle = '添加员工'
    this.isEdit = false
    this.temp = {
      id: 0,
      name: '',
      gender: '男',
      department: '技术部',
      position: '工程师',
      phone: '',
      email: '',
      joinDate: new Date().getTime(),
      status: '在职',
      avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
      address: '',
      remark: ''
    }
    this.dialogVisible = true
  }

  private handleEdit(row: IEmployeeData) {
    this.dialogTitle = '编辑员工'
    this.isEdit = true
    this.temp = Object.assign({}, row)
    this.dialogVisible = true
  }

  private handleView(row: IEmployeeData) {
    this.currentEmployee = Object.assign({}, row)
    this.detailVisible = true
  }

  private async confirmDialog() {
    if (this.isEdit) {
      await updateEmployee(this.temp.id, this.temp)
      this.$message({
        message: '更新成功',
        type: 'success'
      })
    } else {
      await createEmployee(this.temp)
      this.$message({
        message: '添加成功',
        type: 'success'
      })
    }
    this.dialogVisible = false
    this.getList()
  }

  private handleDelete(row: IEmployeeData, index: number) {
    this.$confirm(`此操作将永久删除员工 ${row.name}, 是否继续?`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async() => {
        await deleteEmployee(row.id)
        this.list.splice(index, 1)
        this.$message({
          type: 'success',
          message: '删除成功!'
        })
      })
      .catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        })
      })
  }
}
</script>

<style lang="scss" scoped>
.filter-item {
  margin-bottom: 20px;
}
</style>
