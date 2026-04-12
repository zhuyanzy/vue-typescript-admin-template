<template>
  <div class="dashboard-editor-container">
    <github-corner class="github-corner" />

    <!-- 高级筛选栏 -->
    <search-form
      @search="handleSearch"
      @reset="handleReset"
      @filter-change="handleFilterChange"
      @date-drill-down="handleDateDrillDown"
      @clear-drill-down="handleClearDrillDown"
    />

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
          <radar-chart ref="radarChart" />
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
          <bar-chart
            ref="barChart"
            @chart-click="handleBarChartClick"
          />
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
        <transaction-table ref="transactionTable" />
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
import { Component, Vue, Ref } from 'vue-property-decorator'
import GithubCorner from '@/components/GithubCorner/index.vue'
import BarChart from './components/BarChart.vue'
import BoxCard from './components/BoxCard.vue'
import LineChart, { ILineChartData } from './components/LineChart.vue'
import PanelGroup from './components/PanelGroup.vue'
import PieChart from './components/PieChart.vue'
import RadarChart from './components/RadarChart.vue'
import TodoList from './components/TodoList/index.vue'
import TransactionTable from './components/TransactionTable.vue'
import SearchForm from './components/SearchForm.vue'
import { DashboardModule, IFilterCondition } from '@/store/modules/dashboard'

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
    BarChart,
    BoxCard,
    LineChart,
    PanelGroup,
    PieChart,
    RadarChart,
    TodoList,
    TransactionTable,
    SearchForm
  }
})
export default class extends Vue {
  @Ref('barChart') private barChartRef!: BarChart
  @Ref('radarChart') private radarChartRef!: RadarChart
  @Ref('transactionTable') private transactionTableRef!: TransactionTable

  private lineChartData = lineChartData.newVisitis
  private currentFilters: IFilterCondition = {
    dateRange: [],
    businessLine: '',
    status: ''
  }

  private handleSetLineChartData(type: string) {
    this.lineChartData = lineChartData[type]
  }

  // 处理柱状图点击事件 - 图表联动
  private handleBarChartClick(event: { date: string | null; data: any }) {
    console.log('柱状图点击:', event)
    // 更新雷达图和表格
    this.updateChartsAndTable()
  }

  // 处理搜索
  private handleSearch(filters: IFilterCondition) {
    console.log('执行搜索:', filters)
    this.currentFilters = filters
    this.updateChartsAndTable()
  }

  // 处理重置
  private handleReset() {
    console.log('重置筛选条件')
    this.currentFilters = {
      dateRange: [],
      businessLine: '',
      status: ''
    }
    this.updateChartsAndTable()
  }

  // 处理筛选条件变化
  private handleFilterChange(filters: IFilterCondition) {
    console.log('筛选条件变化:', filters)
    this.currentFilters = filters
    this.updateChartsAndTable()
  }

  // 处理日期下钻
  private handleDateDrillDown(date: string) {
    console.log('日期下钻:', date)
    this.updateChartsAndTable()
  }

  // 处理清除下钻
  private handleClearDrillDown() {
    console.log('清除日期下钻')
    this.updateChartsAndTable()
  }

  // 更新图表和表格
  private updateChartsAndTable() {
    // 更新柱状图
    if (this.barChartRef) {
      this.barChartRef.updateData(this.currentFilters)
    }
    // 更新雷达图
    if (this.radarChartRef) {
      this.radarChartRef.updateData(this.currentFilters)
    }
    // 更新表格
    if (this.transactionTableRef) {
      this.transactionTableRef.updateData(this.currentFilters)
    }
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

  .chart-wrapper {
    background: #fff;
    padding: 16px 16px 0;
    margin-bottom: 32px;
  }
}

@media (max-width:1024px) {
  .chart-wrapper {
    padding: 8px;
  }
}
</style>
