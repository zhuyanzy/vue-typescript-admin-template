<template>
  <div class="transaction-table-container">
    <div class="table-header">
      <h4>{{ tableTitle }}</h4>
      <el-tag
        v-if="selectedDate"
        size="small"
        type="info"
        closable
        @close="clearDateFilter"
      >
        {{ selectedDate }}
      </el-tag>
    </div>
    <el-table
      v-loading="loading"
      :data="filteredList"
      style="width: 100%;padding-top: 15px;"
      :max-height="300"
    >
      <el-table-column
        label="OrderID"
        min-width="180"
      >
        <template slot-scope="{row}">
          {{ row.orderId | orderNoFilter }}
        </template>
      </el-table-column>
      <el-table-column
        label="Date"
        width="100"
        align="center"
      >
        <template slot-scope="{row}">
          {{ row.date }}
        </template>
      </el-table-column>
      <el-table-column
        label="Business"
        width="120"
        align="center"
      >
        <template slot-scope="{row}">
          <el-tag
            size="small"
            :type="getBusinessType(row.businessLine)"
          >
            {{ row.businessLine }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="Price"
        width="120"
        align="center"
      >
        <template slot-scope="{row}">
          ¥{{ row.price | toThousandFilter }}
        </template>
      </el-table-column>
      <el-table-column
        label="Status"
        width="90"
        align="center"
      >
        <template slot-scope="{row}">
          <el-tag
            :type="row.status | transactionStatusFilter"
            size="small"
          >
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
    <div
      v-if="filteredList.length === 0 && !loading"
      class="empty-data"
    >
      <i class="el-icon-info" />
      <span>暂无数据</span>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'
import { getTransactions } from '@/api/transactions'
import { ITransactionData } from '@/api/types'
import { DashboardModule, IFilterCondition } from '@/store/modules/dashboard'

// 扩展的交易数据接口
interface IExtendedTransactionData extends ITransactionData {
  date: string
  businessLine: string
}

@Component({
  name: 'TransactionTable',
  filters: {
    transactionStatusFilter: (status: string) => {
      const statusMap: { [key: string]: string } = {
        success: 'success',
        pending: 'danger',
        abnormal: 'warning',
        normal: 'info'
      }
      return statusMap[status] || 'info'
    },
    orderNoFilter: (str: string) => str.substring(0, 30),
    toThousandFilter: (num: number) => {
      return (+num || 0).toString().replace(/^-?\d+/g, m => m.replace(/(?=(?!\b)(\d{3})+$)/g, ','))
    }
  }
})
export default class extends Vue {
  private list: IExtendedTransactionData[] = []
  private loading = false
  private currentFilters: IFilterCondition = {
    dateRange: [],
    businessLine: '',
    status: ''
  }

  // 日期映射
  private dateMapping: { [key: string]: string } = {
    'Mon': '2024-01-15',
    'Tue': '2024-01-16',
    'Wed': '2024-01-17',
    'Thu': '2024-01-18',
    'Fri': '2024-01-19',
    'Sat': '2024-01-20',
    'Sun': '2024-01-21'
  }

  get selectedDate() {
    return DashboardModule.selectedDate
  }

  get tableTitle() {
    return this.selectedDate ? `${this.selectedDate} 交易详情` : '最新交易'
  }

  // 根据筛选条件过滤列表
  get filteredList() {
    let result = this.list

    // 按日期筛选（来自图表点击）
    if (this.selectedDate) {
      const actualDate = this.dateMapping[this.selectedDate]
      result = result.filter(item => item.date === actualDate)
    }

    // 按业务线筛选
    if (this.currentFilters.businessLine) {
      result = result.filter(item => 
        item.businessLine.toLowerCase() === this.currentFilters.businessLine.toLowerCase()
      )
    }

    // 按状态筛选
    if (this.currentFilters.status) {
      result = result.filter(item => item.status === this.currentFilters.status)
    }

    // 按日期范围筛选
    if (this.currentFilters.dateRange && this.currentFilters.dateRange.length === 2) {
      const [startDate, endDate] = this.currentFilters.dateRange
      result = result.filter(item => {
        return item.date >= startDate && item.date <= endDate
      })
    }

    return result.slice(0, 10)
  }

  created() {
    this.fetchData()
  }

  // 监听 store 中的日期选择变化
  @Watch('selectedDate')
  private onSelectedDateChange() {
    // 日期变化时，表格会自动重新计算 filteredList
  }

  private async fetchData() {
    this.loading = true
    try {
      const { data } = await getTransactions({})
      // 为数据添加日期和业务线字段
      this.list = this.enhanceTransactionData(data.items)
    } catch (error) {
      console.error('获取交易数据失败:', error)
    } finally {
      this.loading = false
    }
  }

  // 增强交易数据，添加日期和业务线
  private enhanceTransactionData(items: ITransactionData[]): IExtendedTransactionData[] {
    const businessLines = ['Technology', 'Finance', 'Healthcare', 'Education', 'Retail']
    const dates = Object.values(this.dateMapping)
    const statuses = ['success', 'pending', 'abnormal', 'normal']

    return items.map((item, index) => {
      const enhancedItem = item as IExtendedTransactionData
      enhancedItem.date = dates[index % dates.length]
      enhancedItem.businessLine = businessLines[index % businessLines.length]
      // 随机分配状态，但保持一致性
      enhancedItem.status = statuses[index % statuses.length]
      return enhancedItem
    })
  }

  // 获取业务线标签类型
  private getBusinessType(businessLine: string): string {
    const typeMap: { [key: string]: string } = {
      'Technology': 'primary',
      'Finance': 'success',
      'Healthcare': 'warning',
      'Education': 'info',
      'Retail': 'danger'
    }
    return typeMap[businessLine] || ''
  }

  // 清除日期筛选
  private clearDateFilter() {
    DashboardModule.SetSelectedDate(null)
  }

  // 根据筛选条件更新数据
  public updateData(filters: IFilterCondition) {
    this.currentFilters = filters
  }
}
</script>

<style lang="scss" scoped>
.transaction-table-container {
  background: #fff;
  padding: 15px;
  border-radius: 4px;

  .table-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;

    h4 {
      margin: 0;
      font-size: 16px;
      color: #303133;
    }
  }

  .empty-data {
    text-align: center;
    padding: 40px 0;
    color: #909399;

    i {
      font-size: 24px;
      margin-bottom: 10px;
      display: block;
    }
  }
}
</style>
