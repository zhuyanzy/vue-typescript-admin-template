<template>
  <div class="advanced-filter">
    <el-form
      :model="formData"
      :inline="true"
      class="filter-form"
    >
      <el-form-item label="日期范围">
        <el-date-picker
          v-model="formData.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd"
          :picker-options="pickerOptions"
          @change="handleFilterChange"
        />
      </el-form-item>

      <el-form-item label="业务线">
        <el-select
          v-model="formData.businessLine"
          placeholder="请选择业务线"
          clearable
          @change="handleFilterChange"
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
          @change="handleFilterChange"
        >
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="关键词">
        <el-input
          v-model="formData.keyword"
          placeholder="请输入关键词"
          clearable
          @keyup.enter.native="handleFilterChange"
          @clear="handleFilterChange"
        />
      </el-form-item>

      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          @click="handleFilterChange"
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

    <div
      v-if="hasActiveFilters"
      class="active-filters"
    >
      <span class="filter-label">当前筛选：</span>
      <el-tag
        v-if="formData.dateRange && formData.dateRange.length > 0"
        closable
        size="small"
        @close="clearFilter('dateRange')"
      >
        日期: {{ formData.dateRange[0] }} ~ {{ formData.dateRange[1] }}
      </el-tag>
      <el-tag
        v-if="formData.businessLine"
        closable
        size="small"
        @close="clearFilter('businessLine')"
      >
        业务线: {{ getBusinessLineLabel(formData.businessLine) }}
      </el-tag>
      <el-tag
        v-if="formData.status"
        closable
        size="small"
        @close="clearFilter('status')"
      >
        状态: {{ getStatusLabel(formData.status) }}
      </el-tag>
      <el-tag
        v-if="formData.keyword"
        closable
        size="small"
        @close="clearFilter('keyword')"
      >
        关键词: {{ formData.keyword }}
      </el-tag>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Prop, Watch } from 'vue-property-decorator'
import { IFilterConditions } from '@/store/modules/dashboard'

interface SelectOption {
  value: string
  label: string
}

@Component({
  name: 'AdvancedFilter'
})
export default class extends Vue {
  @Prop({ default: () => ({}) }) private value!: IFilterConditions

  private formData: IFilterConditions = {
    dateRange: [],
    businessLine: '',
    status: '',
    keyword: ''
  }

  private pickerOptions = {
    shortcuts: [{
      text: '最近一周',
      onClick(picker: any) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
        picker.$emit('pick', [start, end])
      }
    }, {
      text: '最近一个月',
      onClick(picker: any) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
        picker.$emit('pick', [start, end])
      }
    }, {
      text: '最近三个月',
      onClick(picker: any) {
        const end = new Date()
        const start = new Date()
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
        picker.$emit('pick', [start, end])
      }
    }]
  }

  private businessLineOptions: SelectOption[] = [
    { value: 'technology', label: 'Technology' },
    { value: 'industries', label: 'Industries' },
    { value: 'forex', label: 'Forex' },
    { value: 'gold', label: 'Gold' },
    { value: 'forecasts', label: 'Forecasts' }
  ]

  private statusOptions: SelectOption[] = [
    { value: 'success', label: '成功' },
    { value: 'pending', label: '处理中' },
    { value: 'failed', label: '失败' },
    { value: 'exception', label: '异常' }
  ]

  get hasActiveFilters(): boolean {
    return !!(
      (this.formData.dateRange && this.formData.dateRange.length > 0) ||
      this.formData.businessLine ||
      this.formData.status ||
      this.formData.keyword
    )
  }

  @Watch('value', { deep: true, immediate: true })
  private onValueChange(val: IFilterConditions) {
    this.formData = { ...val }
  }

  private handleFilterChange() {
    this.$emit('input', { ...this.formData })
    this.$emit('change', { ...this.formData })
  }

  private handleReset() {
    this.formData = {
      dateRange: [],
      businessLine: '',
      status: '',
      keyword: ''
    }
    this.$emit('input', { ...this.formData })
    this.$emit('reset')
  }

  private clearFilter(field: keyof IFilterConditions) {
    if (field === 'dateRange') {
      this.formData.dateRange = []
    } else {
      (this.formData as any)[field] = ''
    }
    this.handleFilterChange()
  }

  private getBusinessLineLabel(value: string): string {
    const option = this.businessLineOptions.find(item => item.value === value)
    return option ? option.label : value
  }

  private getStatusLabel(value: string): string {
    const option = this.statusOptions.find(item => item.value === value)
    return option ? option.label : value
  }
}
</script>

<style lang="scss" scoped>
.advanced-filter {
  background: #fff;
  padding: 16px;
  margin-bottom: 16px;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);

  .filter-form {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;

    .el-form-item {
      margin-bottom: 10px;
      margin-right: 16px;

      &:last-child {
        margin-right: 0;
      }
    }
  }

  .active-filters {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #ebeef5;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;

    .filter-label {
      color: #606266;
      font-size: 14px;
      margin-right: 8px;
    }

    .el-tag {
      margin-right: 8px;
    }
  }
}
</style>
