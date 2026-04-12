<template>
  <div class="app-container">
    <div class="filter-container">
      <el-input
        v-model="listQuery.name"
        :placeholder="$t('table.employeeName')"
        style="width: 200px;"
        class="filter-item"
        @keyup.enter.native="handleFilter"
      />
      <el-select
        v-model="listQuery.department"
        :placeholder="$t('table.employeeDepartment')"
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
        :placeholder="$t('table.employeeStatus')"
        clearable
        style="width: 120px"
        class="filter-item"
      >
        <el-option
          :label="$t('table.active')"
          value="active"
        />
        <el-option
          :label="$t('table.inactive')"
          value="inactive"
        />
      </el-select>
      <el-button
        v-waves
        class="filter-item"
        type="primary"
        icon="el-icon-search"
        @click="handleFilter"
      >
        {{ $t('table.search') }}
      </el-button>
      <el-button
        class="filter-item"
        style="margin-left: 10px;"
        type="primary"
        icon="el-icon-edit"
        @click="handleCreate"
      >
        {{ $t('table.addEmployee') }}
      </el-button>
    </div>

    <el-table
      :key="tableKey"
      v-loading="listLoading"
      :data="list"
      border
      fit
      highlight-current-row
      style="width: 100%;"
    >
      <el-table-column
        :label="$t('table.id')"
        prop="id"
        align="center"
        width="80"
      >
        <template slot-scope="{row}">
          <span>{{ row.id }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('table.employeeName')"
        min-width="120px"
      >
        <template slot-scope="{row}">
          <span
            class="link-type"
            @click="handleShowDetail(row)"
          >{{ row.name }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('table.employeePosition')"
        width="150px"
        align="center"
      >
        <template slot-scope="{row}">
          <span>{{ row.position }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('table.employeeDepartment')"
        width="150px"
        align="center"
      >
        <template slot-scope="{row}">
          <el-tag>{{ row.department }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('table.employeeEmail')"
        min-width="180px"
        align="center"
      >
        <template slot-scope="{row}">
          <span>{{ row.email }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('table.employeePhone')"
        width="150px"
        align="center"
      >
        <template slot-scope="{row}">
          <span>{{ row.phone }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('table.employeeStatus')"
        class-name="status-col"
        width="100"
        align="center"
      >
        <template slot-scope="{row}">
          <el-tag :type="row.status | statusFilter">
            {{ row.status === 'active' ? $t('table.active') : $t('table.inactive') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('table.employeeJoinDate')"
        width="150px"
        align="center"
      >
        <template slot-scope="{row}">
          <span>{{ row.joinDate }}</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('table.actions')"
        align="center"
        width="250"
        class-name="fixed-width"
      >
        <template slot-scope="{row, $index}">
          <el-button
            type="primary"
            size="mini"
            @click="handleShowDetail(row)"
          >
            {{ $t('table.detail') }}
          </el-button>
          <el-button
            type="primary"
            size="mini"
            @click="handleUpdate(row)"
          >
            {{ $t('table.edit') }}
          </el-button>
          <el-button
            size="mini"
            type="danger"
            @click="handleDelete(row, $index)"
          >
            {{ $t('table.delete') }}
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

    <!-- Create/Edit Dialog -->
    <el-dialog
      :title="textMap[dialogStatus]"
      :visible.sync="dialogFormVisible"
    >
      <el-form
        ref="dataForm"
        :rules="rules"
        :model="tempEmployeeData"
        label-position="left"
        label-width="100px"
        style="width: 400px; margin-left:50px;"
      >
        <el-form-item
          :label="$t('table.employeeName')"
          prop="name"
        >
          <el-input v-model="tempEmployeeData.name" />
        </el-form-item>
        <el-form-item
          :label="$t('table.employeePosition')"
          prop="position"
        >
          <el-input v-model="tempEmployeeData.position" />
        </el-form-item>
        <el-form-item
          :label="$t('table.employeeDepartment')"
          prop="department"
        >
          <el-select
            v-model="tempEmployeeData.department"
            class="filter-item"
            placeholder="Please select"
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
        <el-form-item :label="$t('table.employeeEmail')">
          <el-input v-model="tempEmployeeData.email" />
        </el-form-item>
        <el-form-item :label="$t('table.employeePhone')">
          <el-input v-model="tempEmployeeData.phone" />
        </el-form-item>
        <el-form-item :label="$t('table.employeeStatus')">
          <el-select
            v-model="tempEmployeeData.status"
            class="filter-item"
            placeholder="Please select"
            style="width: 100%"
          >
            <el-option
              :label="$t('table.active')"
              value="active"
            />
            <el-option
              :label="$t('table.inactive')"
              value="inactive"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('table.employeeJoinDate')">
          <el-date-picker
            v-model="tempEmployeeData.joinDate"
            type="date"
            placeholder="Please pick a date"
            style="width: 100%"
            value-format="yyyy-MM-dd"
          />
        </el-form-item>
        <el-form-item :label="$t('table.employeeAddress')">
          <el-input
            v-model="tempEmployeeData.address"
            :autosize="{minRows: 2, maxRows: 4}"
            type="textarea"
            placeholder="Please input"
          />
        </el-form-item>
        <el-form-item :label="$t('table.employeeIntroduction')">
          <el-input
            v-model="tempEmployeeData.introduction"
            :autosize="{minRows: 2, maxRows: 4}"
            type="textarea"
            placeholder="Please input"
          />
        </el-form-item>
      </el-form>
      <div
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="dialogFormVisible = false">
          {{ $t('table.cancel') }}
        </el-button>
        <el-button
          type="primary"
          @click="dialogStatus==='create'?createData():updateData()"
        >
          {{ $t('table.confirm') }}
        </el-button>
      </div>
    </el-dialog>

    <!-- Detail Dialog -->
    <el-dialog
      :title="$t('table.detail')"
      :visible.sync="dialogDetailVisible"
    >
      <el-form
        label-position="left"
        label-width="100px"
        style="width: 400px; margin-left:50px;"
      >
        <el-form-item :label="$t('table.id')">
          <span style="color: #606266;">{{ tempEmployeeData.id }}</span>
        </el-form-item>
        <el-form-item :label="$t('table.employeeName')">
          <span style="color: #606266;">{{ tempEmployeeData.name }}</span>
        </el-form-item>
        <el-form-item :label="$t('table.employeePosition')">
          <span style="color: #606266;">{{ tempEmployeeData.position }}</span>
        </el-form-item>
        <el-form-item :label="$t('table.employeeDepartment')">
          <el-tag size="small">{{ tempEmployeeData.department }}</el-tag>
        </el-form-item>
        <el-form-item :label="$t('table.employeeEmail')">
          <span style="color: #606266;">{{ tempEmployeeData.email }}</span>
        </el-form-item>
        <el-form-item :label="$t('table.employeePhone')">
          <span style="color: #606266;">{{ tempEmployeeData.phone }}</span>
        </el-form-item>
        <el-form-item :label="$t('table.employeeStatus')">
          <el-tag
            :type="tempEmployeeData.status === 'active' ? 'success' : 'info'"
            size="small"
          >
            {{ tempEmployeeData.status === 'active' ? $t('table.active') : $t('table.inactive') }}
          </el-tag>
        </el-form-item>
        <el-form-item :label="$t('table.employeeJoinDate')">
          <span style="color: #606266;">{{ tempEmployeeData.joinDate }}</span>
        </el-form-item>
        <el-form-item :label="$t('table.employeeAddress')">
          <span style="color: #606266;">{{ tempEmployeeData.address || '-' }}</span>
        </el-form-item>
        <el-form-item :label="$t('table.employeeIntroduction')">
          <span style="color: #606266;">{{ tempEmployeeData.introduction || '-' }}</span>
        </el-form-item>
      </el-form>
      <div
        slot="footer"
        class="dialog-footer"
      >
        <el-button
          type="primary"
          @click="dialogDetailVisible = false"
        >
          {{ $t('table.confirm') }}
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator'
import { Form } from 'element-ui'
import { cloneDeep } from 'lodash'
import { getEmployees, createEmployee, updateEmployee, deleteEmployee, defaultEmployeeData } from '@/api/employees'
import { IEmployeeData } from '@/api/types'
import Pagination from '@/components/Pagination/index.vue'

const departmentOptions = ['技术部', '市场部', '销售部', '人事部', '财务部', '运营部']

@Component({
  name: 'EmployeeList',
  components: {
    Pagination
  },
  filters: {
    statusFilter: (status: string) => {
      const statusMap: { [key: string]: string } = {
        active: 'success',
        inactive: 'info'
      }
      return statusMap[status]
    }
  }
})
export default class extends Vue {
  private tableKey = 0
  private list: IEmployeeData[] = []
  private total = 0
  private listLoading = true
  private listQuery = {
    page: 1,
    limit: 20,
    name: undefined as string | undefined,
    department: undefined as string | undefined,
    status: undefined as string | undefined
  }

  private departmentOptions = departmentOptions
  private dialogFormVisible = false
  private dialogDetailVisible = false
  private dialogStatus = ''
  private textMap = {
    update: 'Edit',
    create: 'Create'
  }

  private rules = {
    name: [{ required: true, message: 'name is required', trigger: 'blur' }],
    position: [{ required: true, message: 'position is required', trigger: 'blur' }],
    department: [{ required: true, message: 'department is required', trigger: 'change' }]
  }

  private tempEmployeeData: IEmployeeData = cloneDeep(defaultEmployeeData)

  created() {
    this.textMap.update = this.$t('table.editEmployee') as string
    this.textMap.create = this.$t('table.addEmployee') as string
    this.getList()
  }

  private async getList() {
    this.listLoading = true
    try {
      // 清理查询参数，将空字符串转换为 undefined
      const params = {
        page: this.listQuery.page,
        limit: this.listQuery.limit,
        name: this.listQuery.name || undefined,
        department: this.listQuery.department || undefined,
        status: this.listQuery.status || undefined
      }
      const { data } = await getEmployees(params)
      this.list = data.items || []
      this.total = data.total || 0
    } catch (error) {
      console.error('Failed to get employee list:', error)
      this.$message.error('Failed to get employee list')
    }
    this.listLoading = false
  }

  private handleFilter() {
    this.listQuery.page = 1
    this.getList()
  }

  private handleCreate() {
    this.tempEmployeeData = cloneDeep(defaultEmployeeData)
    this.dialogStatus = 'create'
    this.dialogFormVisible = true
    this.$nextTick(() => {
      (this.$refs.dataForm as Form).clearValidate()
    })
  }

  private handleUpdate(row: IEmployeeData) {
    this.tempEmployeeData = Object.assign({}, row)
    this.dialogStatus = 'update'
    this.dialogFormVisible = true
    this.$nextTick(() => {
      (this.$refs.dataForm as Form).clearValidate()
    })
  }

  private handleShowDetail(row: IEmployeeData) {
    this.tempEmployeeData = Object.assign({}, row)
    this.dialogDetailVisible = true
  }

  private createData() {
    (this.$refs.dataForm as Form).validate(async(valid) => {
      if (valid) {
        try {
          const { data } = await createEmployee(this.tempEmployeeData)
          if (data && data.employee) {
            this.list.unshift(data.employee)
            this.total += 1
            this.dialogFormVisible = false
            this.$notify({
              title: 'Success',
              message: this.$t('table.createSuccess') as string,
              type: 'success',
              duration: 2000
            })
          }
        } catch (error) {
          console.error('Failed to create employee:', error)
          this.$message.error('Failed to create employee')
        }
      }
    })
  }

  private updateData() {
    (this.$refs.dataForm as Form).validate(async(valid) => {
      if (valid) {
        try {
          const tempData = Object.assign({}, this.tempEmployeeData)
          const { data } = await updateEmployee(tempData.id, tempData)
          if (data && data.employee) {
            const index = this.list.findIndex(v => v.id === data.employee.id)
            if (index >= 0) {
              this.list.splice(index, 1, data.employee)
            }
            this.dialogFormVisible = false
            this.$notify({
              title: 'Success',
              message: this.$t('table.updateSuccess') as string,
              type: 'success',
              duration: 2000
            })
          }
        } catch (error) {
          console.error('Failed to update employee:', error)
          this.$message.error('Failed to update employee')
        }
      }
    })
  }

  private handleDelete(row: IEmployeeData, index: number) {
    this.$confirm(this.$t('table.deleteConfirm') as string, this.$t('table.operationConfirm') as string, {
      confirmButtonText: this.$t('table.confirm') as string,
      cancelButtonText: this.$t('table.cancel') as string,
      type: 'warning'
    }).then(async() => {
      try {
        await deleteEmployee(row.id)
        this.list.splice(index, 1)
        this.total -= 1
        this.$notify({
          title: 'Success',
          message: this.$t('table.deleteSuccess') as string,
          type: 'success',
          duration: 2000
        })
      } catch (error) {
        console.error('Failed to delete employee:', error)
        this.$message.error('Failed to delete employee')
      }
    }).catch(() => {
      // Cancel delete
    })
  }
}
</script>
