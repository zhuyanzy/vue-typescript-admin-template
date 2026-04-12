<template>
  <el-table
    :data="filteredData"
    style="width: 100%;padding-top: 15px;"
  >
    <el-table-column
      label="OrderID"
      min-width="200"
    >
      <template slot-scope="{row}">
        {{ row.orderId | orderNoFilter }}
      </template>
    </el-table-column>
    <el-table-column
      label="Price"
      width="195"
      align="center"
    >
      <template slot-scope="{row}">
        ¥{{ row.price | toThousandFilter }}
      </template>
    </el-table-column>
    <el-table-column
      label="Status"
      width="100"
      align="center"
    >
      <template slot-scope="{row}">
        <el-tag :type="row.status | transactionStatusFilter">
          {{ row.status }}
        </el-tag>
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
  </el-table>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'
import { getTransactions } from '@/api/transactions'
import { ITransactionData } from '@/api/types'
import { DashboardModule, IFilterConditions } from '@/store/modules/dashboard'

interface ExtendedTransactionData extends ITransactionData {
  date: string
  businessLine: string
}

const dayOrderMap: { [key: string]: number } = {
  'Mon': 0,
  'Tue': 1,
  'Wed': 2,
  'Thu': 3,
  'Fri': 4,
  'Sat': 5,
  'Sun': 6
}

@Component({
  name: 'TransactionTable',
  filters: {
    transactionStatusFilter: (status: string) => {
      const statusMap: { [key: string]: string } = {
        success: 'success',
        pending: 'danger'
      }
      return statusMap[status]
    },
    orderNoFilter: (str: string) => str.substring(0, 30),
    toThousandFilter: (num: number) => {
      return (+num || 0).toString().replace(/^-?\d+/g, m => m.replace(/(?=(?!\b)(\d{3})+$)/g, ','))
    }
  }
})
export default class extends Vue {
  private allData: ExtendedTransactionData[] = []
  private list: ExtendedTransactionData[] = []

  get selectedDate() {
    return DashboardModule.selectedDate
  }

  get filterConditions() {
    return DashboardModule.filterConditions
  }

  get filteredData(): ExtendedTransactionData[] {
    let result = [...this.list]

    if (this.selectedDate) {
      result = result.filter(item => item.date === this.selectedDate)
    }

    const conditions = this.filterConditions
    if (conditions.businessLine) {
      result = result.filter(item => item.businessLine === conditions.businessLine)
    }
    if (conditions.status) {
      result = result.filter(item => item.status === conditions.status)
    }
    if (conditions.keyword) {
      const keyword = conditions.keyword.toLowerCase()
      result = result.filter(item => 
        item.orderId.toLowerCase().includes(keyword)
      )
    }

    return result.slice(0, 8)
  }

  created() {
    this.fetchData()
  }

  @Watch('selectedDate')
  private onSelectedDateChange() {
    this.applyFilters()
  }

  @Watch('filterConditions', { deep: true })
  private onFilterConditionsChange() {
    this.applyFilters()
  }

  private async fetchData() {
    const { data } = await getTransactions({ /* Your params here */ })
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const businessLines = ['technology', 'industries', 'forex', 'gold', 'forecasts']
    const statuses = ['success', 'pending']
    
    this.allData = data.items.map((item: ITransactionData, index: number) => ({
      ...item,
      date: days[index % 7],
      businessLine: businessLines[index % 5],
      status: statuses[index % 2]
    }))
    
    this.list = this.allData
  }

  private applyFilters() {
    this.filteredData
  }
}
</script>
