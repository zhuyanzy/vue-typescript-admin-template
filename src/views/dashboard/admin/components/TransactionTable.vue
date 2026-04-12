<template>
  <div class="transaction-table-container">
    <div class="table-header">
      <span class="table-title">Transaction Records</span>
      <div class="filter-tags">
        <el-tag
          v-if="selectedDate"
          size="small"
          type="primary"
          closable
          @close="clearDateFilter"
        >
          Date: {{ selectedDate }}
        </el-tag>
        <el-tag
          v-if="filterConditions.businessLine"
          size="small"
          type="success"
          closable
          @close="clearBusinessLineFilter"
        >
          Line: {{ filterConditions.businessLine }}
        </el-tag>
        <el-tag
          v-if="filterConditions.status"
          size="small"
          type="warning"
          closable
          @close="clearStatusFilter"
        >
          Status: {{ filterConditions.status }}
        </el-tag>
      </div>
    </div>
    <el-table
      :data="list"
      style="width: 100%;padding-top: 15px;"
      v-loading="loading"
    >
      <el-table-column
        label="OrderID"
        min-width="150"
      >
        <template slot-scope="{row}">
          {{ row.orderId | orderNoFilter }}
        </template>
      </el-table-column>
      <el-table-column
        label="Day"
        width="80"
        align="center"
      >
        <template slot-scope="{row}">
          <el-tag size="mini">{{ row.day }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="Business Line"
        width="120"
        align="center"
      >
        <template slot-scope="{row}">
          {{ row.businessLine }}
        </template>
      </el-table-column>
      <el-table-column
        label="Price"
        width="100"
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
          <el-tag :type="row.status | transactionStatusFilter" size="small">
            {{ row.status }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator'
import { getTransactions } from '@/api/transactions'
import { ITransactionData } from '@/api/types'
import { DashboardModule } from '@/store/modules/dashboard'

@Component({
  name: 'TransactionTable',
  filters: {
    transactionStatusFilter: (status: string) => {
      const statusMap: { [key: string]: string } = {
        success: 'success',
        pending: 'warning',
        exception: 'danger'
      }
      return statusMap[status] || 'info'
    },
    orderNoFilter: (str: string) => str.substring(0, 12),
    toThousandFilter: (num: number) => {
      return (+num || 0).toString().replace(/^-?\d+/g, m => m.replace(/(?=(?!\b)(\d{3})+$)/g, ','))
    }
  }
})
export default class extends Vue {
  private list: ITransactionData[] = []
  private loading = false

  get selectedDate() {
    return DashboardModule.selectedDate
  }

  get filterConditions() {
    return DashboardModule.filterConditions
  }

  created() {
    this.fetchData()
  }

  @Watch('selectedDate')
  private onSelectedDateChange() {
    this.fetchData()
  }

  @Watch('filterConditions', { deep: true })
  private onFilterConditionsChange() {
    this.fetchData()
  }

  private async fetchData() {
    this.loading = true
    const params: any = {}

    if (this.selectedDate) {
      params.day = this.selectedDate
    }
    if (this.filterConditions.businessLine) {
      params.businessLine = this.filterConditions.businessLine
    }
    if (this.filterConditions.status) {
      params.status = this.filterConditions.status
    }

    const { data } = await getTransactions(params)
    this.list = data.items
    this.loading = false
  }

  private clearDateFilter() {
    DashboardModule.SetSelectedDate(null)
  }

  private clearBusinessLineFilter() {
    DashboardModule.SetFilterConditions({ businessLine: '' })
  }

  private clearStatusFilter() {
    DashboardModule.SetFilterConditions({ status: '' })
  }
}
</script>

<style lang="scss" scoped>
.transaction-table-container {
  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .table-title {
      font-size: 14px;
      font-weight: 600;
      color: #303133;
    }

    .filter-tags {
      ::v-deep .el-tag {
        margin-left: 8px;
      }
    }
  }
}
</style>
