<template>
  <div class="search-form-container">
    <el-form
      :model="formData"
      inline
      class="search-form"
    >
      <el-form-item label="日期范围">
        <el-date-picker
          v-model="formData.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd"
          :clearable="true"
        />
      </el-form-item>

      <el-form-item label="业务线">
        <el-select
          v-model="formData.businessLine"
          placeholder="请选择业务线"
          clearable
        >
          <el-option
            v-for="item in businessLineOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="状态">
        <el-select
          v-model="formData.status"
          placeholder="请选择状态"
          clearable
        >
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          @click="handleSearch"
        >
          查询
        </el-button>
        <el-button
          icon="el-icon-refresh"
          @click="handleReset"
        >
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <!-- 当前选中的筛选条件标签 -->
    <div
      v-if="hasActiveFilters"
      class="filter-tags"
    >
      <span class="filter-label">当前筛选：</span>
      <el-tag
        v-if="formData.dateRange && formData.dateRange.length > 0"
        closable
        @close="clearDateRange"
      >
        日期: {{ formData.dateRange[0] }} 至 {{ formData.dateRange[1] }}
      </el-tag>
      <el-tag
        v-if="formData.businessLine"
        closable
        @close="clearBusinessLine"
      >
        业务线: {{ getBusinessLineLabel(formData.businessLine) }}
      </el-tag>
      <el-tag
        v-if="formData.status"
        closable
        @close="clearStatus"
      >
        状态: {{ getStatusLabel(formData.status) }}
      </el-tag>
    </div>

    <!-- 图表联动提示 -->
    <div
      v-if="selectedDate"
      class="drill-down-info"
    >
      <el-alert
        :title="`当前正在查看 ${selectedDate} 的数据详情`"
        type="info"
        show-icon
        :closable="false"
      >
        <template slot="default">
          <el-button
            type="text"
            size="small"
            @click="clearSelectedDate"
          >
            清除筛选
          </el-button>
        </template>
      </el-alert>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'
import { DashboardModule, IFilterCondition } from '@/store/modules/dashboard'

// 业务线选项
const businessLineOptions = [
  { label: 'Technology', value: 'technology' },
  { label: 'Finance', value: 'finance' },
  { label: 'Healthcare', value: 'healthcare' },
  { label: 'Education', value: 'education' },
  { label: 'Retail', value: 'retail' }
]

// 状态选项
const statusOptions = [
  { label: '正常', value: 'normal' },
  { label: '异常', value: 'abnormal' },
  { label: '警告', value: 'warning' },
  { label: '成功', value: 'success' }
]

@Component({
  name: 'SearchForm'
})
export default class extends Vue {
  // 表单数据
  private formData: IFilterCondition = {
    dateRange: [],
    businessLine: '',
    status: ''
  }

  // 选项数据
  private businessLineOptions = businessLineOptions
  private statusOptions = statusOptions

  // 获取当前选中的日期
  get selectedDate() {
    return DashboardModule.selectedDate
  }

  // 是否有激活的筛选条件
  get hasActiveFilters() {
    return (
      (this.formData.dateRange && this.formData.dateRange.length > 0) ||
      this.formData.businessLine ||
      this.formData.status
    )
  }

  created() {
    // 从 store 恢复筛选条件
    this.formData = { ...DashboardModule.filterConditions }
  }

  // 深度监听表单变化，自动触发查询
  @Watch('formData', { deep: true })
  private onFormDataChange(newVal: IFilterCondition) {
    // 更新 store 中的筛选条件
    DashboardModule.SetFilterConditions(newVal)
    // 触发父组件查询
    this.$emit('filter-change', newVal)
  }

  // 监听 store 中的日期选择变化
  @Watch('selectedDate')
  private onSelectedDateChange(newVal: string | null) {
    if (newVal) {
      // 当通过图表下钻选择日期时，自动设置日期范围
      this.$emit('date-drill-down', newVal)
    }
  }

  // 查询按钮
  private handleSearch() {
    this.$emit('search', this.formData)
  }

  // 重置按钮
  private handleReset() {
    this.formData = {
      dateRange: [],
      businessLine: '',
      status: ''
    }
    DashboardModule.ResetFilterConditions()
    this.$emit('reset')
  }

  // 清除日期范围
  private clearDateRange() {
    this.formData.dateRange = []
  }

  // 清除业务线
  private clearBusinessLine() {
    this.formData.businessLine = ''
  }

  // 清除状态
  private clearStatus() {
    this.formData.status = ''
  }

  // 清除选中的日期
  private clearSelectedDate() {
    DashboardModule.SetSelectedDate(null)
    this.$emit('clear-drill-down')
  }

  // 获取业务线标签
  private getBusinessLineLabel(value: string): string {
    const item = this.businessLineOptions.find(opt => opt.value === value)
    return item ? item.label : value
  }

  // 获取状态标签
  private getStatusLabel(value: string): string {
    const item = this.statusOptions.find(opt => opt.value === value)
    return item ? item.label : value
  }
}
</script>

<style lang="scss" scoped>
.search-form-container {
  background: #fff;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: 4px;

  .search-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;

    .el-form-item {
      margin-bottom: 10px;
      margin-right: 20px;
    }
  }

  .filter-tags {
    margin-top: 15px;
    padding-top: 15px;
    border-top: 1px solid #ebeef5;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;

    .filter-label {
      color: #606266;
      font-size: 14px;
    }

    .el-tag {
      margin-right: 10px;
    }
  }

  .drill-down-info {
    margin-top: 15px;

    ::v-deep .el-alert {
      .el-alert__content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
      }
    }
  }
}
</style>
