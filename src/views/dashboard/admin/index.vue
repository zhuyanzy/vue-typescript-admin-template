<template>
  <div class="dashboard-editor-container">
    <github-corner class="github-corner" />

    <el-alert
      title="💡 Interactive Demo"
      type="info"
      :closable="false"
      style="margin-bottom: 16px;"
    >
      <template slot="description">
        1. Click on any bar in the <strong>Weekly Visit Statistics</strong> chart to filter data by selected day<br>
        2. Use the <strong>Advanced Filter</strong> below to combine multiple filter conditions
      </template>
    </el-alert>

    <div class="filter-section">
      <h3 class="section-title">
        <svg-icon icon-class="filter" />
        Advanced Filter
      </h3>
      <search-form
        v-model="filterForm"
        :fields="searchFields"
        @search="handleSearch"
        @reset="handleReset"
      />
    </div>

    <panel-group @handle-set-line-chart-data="handleSetLineChartData" />

    <el-row style="background:#fff;padding:16px 16px 0;margin-bottom:32px;">
      <line-chart :chart-data="lineChartData" />
    </el-row>

    <el-row :gutter="32">
      <el-col
        :xs="24"
        :sm="24"
        :lg="8"
      >
        <div class="chart-wrapper">
          <radar-chart />
        </div>
      </el-col>
      <el-col
        :xs="24"
        :sm="24"
        :lg="8"
      >
        <div class="chart-wrapper">
          <pie-chart />
        </div>
      </el-col>
      <el-col
        :xs="24"
        :sm="24"
        :lg="8"
      >
        <div class="chart-wrapper">
          <bar-chart />
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="8">
      <el-col
        :xs="{span: 24}"
        :sm="{span: 24}"
        :md="{span: 24}"
        :lg="{span: 12}"
        :xl="{span: 12}"
        style="padding-right:8px;margin-bottom:30px;"
      >
        <div class="chart-wrapper">
          <transaction-table />
        </div>
      </el-col>
      <el-col
        :xs="{span: 24}"
        :sm="{span: 12}"
        :md="{span: 12}"
        :lg="{span: 6}"
        :xl="{span: 6}"
        style="margin-bottom:30px;"
      >
        <todo-list />
      </el-col>
      <el-col
        :xs="{span: 24}"
        :sm="{span: 12}"
        :md="{span: 12}"
        :lg="{span: 6}"
        :xl="{span: 6}"
        style="margin-bottom:30px;"
      >
        <box-card />
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts">
import 'echarts/theme/macarons.js'
import { Component, Vue, Watch } from 'vue-property-decorator'
import GithubCorner from '@/components/GithubCorner/index.vue'
import SearchForm, { ISearchField } from '@/components/SearchForm/index.vue'
import BarChart from './components/BarChart.vue'
import BoxCard from './components/BoxCard.vue'
import LineChart, { ILineChartData } from './components/LineChart.vue'
import PanelGroup from './components/PanelGroup.vue'
import PieChart from './components/PieChart.vue'
import RadarChart from './components/RadarChart.vue'
import TodoList from './components/TodoList/index.vue'
import TransactionTable from './components/TransactionTable.vue'
import { DashboardModule, IFilterConditions } from '@/store/modules/dashboard'

const lineChartData: { [type: string]: ILineChartData } = {
  newVisitis: {
    expectedData: [100, 120, 161, 134, 105, 160, 165],
    actualData: [120, 82, 91, 154, 162, 140, 145]
  },
  messages: {
    expectedData: [200, 192, 120, 144, 160, 130, 140],
    actualData: [180, 160, 151, 106, 145, 150, 130]
  },
  purchases: {
    expectedData: [80, 100, 121, 104, 105, 90, 100],
    actualData: [120, 90, 100, 138, 142, 130, 130]
  },
  shoppings: {
    expectedData: [130, 140, 141, 142, 145, 150, 160],
    actualData: [120, 82, 91, 154, 162, 140, 130]
  }
}

@Component({
  name: 'DashboardAdmin',
  components: {
    GithubCorner,
    SearchForm,
    BarChart,
    BoxCard,
    LineChart,
    PanelGroup,
    PieChart,
    RadarChart,
    TodoList,
    TransactionTable
  }
})
export default class extends Vue {
  private lineChartData = lineChartData.newVisitis

  private filterForm: IFilterConditions = {
    startDate: '',
    endDate: '',
    businessLine: '',
    status: ''
  }

  private searchFields: Array<ISearchField<IFilterConditions>> = [
    {
      key: 'businessLine',
      label: 'Business Line',
      type: 'select',
      options: [
        { label: 'Technology', value: 'Technology' },
        { label: 'Marketing', value: 'Marketing' },
        { label: 'Sales', value: 'Sales' },
        { label: 'Administration', value: 'Administration' },
        { label: 'Support', value: 'Support' }
      ]
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { label: 'Success', value: 'success' },
        { label: 'Pending', value: 'pending' },
        { label: 'Exception', value: 'exception' }
      ]
    },
    {
      type: 'dateRange',
      label: 'Date Range',
      startKey: 'startDate',
      endKey: 'endDate'
    }
  ]

  @Watch('filterForm', { deep: true })
  private onFilterFormChange() {
    DashboardModule.SetFilterConditions(this.filterForm)
  }

  private handleSetLineChartData(type: string) {
    this.lineChartData = lineChartData[type]
  }

  private handleSearch() {
    this.$message.success('Filter applied!')
  }

  private handleReset() {
    DashboardModule.ResetFilters()
    this.$message.info('All filters have been reset')
  }
}
</script>

<style lang="scss" scoped>
.dashboard-editor-container {
  padding: 32px;
  background-color: rgb(240, 242, 245);
  position: relative;

  .github-corner {
    position: absolute;
    top: 0px;
    border: 0;
    right: 0;
  }

  .filter-section {
    .section-title {
      display: flex;
      align-items: center;
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 12px;

      ::v-deep .svg-icon {
        margin-right: 8px;
        font-size: 20px;
      }
    }
  }

  .chart-wrapper {
    background: #fff;
    padding: 16px 16px 0;
    margin-bottom: 32px;
    border-radius: 4px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  }
}

@media (max-width:1024px) {
  .chart-wrapper {
    padding: 8px;
  }
}
</style>
