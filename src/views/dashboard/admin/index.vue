<template>
  <div class="dashboard-editor-container">
    <github-corner class="github-corner" />

    <advanced-filter
      v-model="filterConditions"
      @change="handleFilterChange"
      @reset="handleFilterReset"
    />

    <el-row
      v-if="selectedDate"
      class="selected-date-info"
    >
      <el-alert
        :title="`当前选中: ${selectedDate}，图表数据已过滤显示该日期详情`"
        type="info"
        show-icon
        closable
        @close="clearSelectedDate"
      />
    </el-row>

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
          <bar-chart
            @date-selected="handleDateSelected"
            @date-unselected="handleDateUnselected"
          />
          <div class="chart-tip">
            <el-tag
              size="mini"
              type="info"
            >
              点击柱状图可查看对应日期详情
            </el-tag>
          </div>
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
        <transaction-table />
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
import { Component, Vue } from 'vue-property-decorator'
import GithubCorner from '@/components/GithubCorner/index.vue'
import AdvancedFilter from '@/components/AdvancedFilter/index.vue'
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
    AdvancedFilter,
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

  get selectedDate() {
    return DashboardModule.selectedDate
  }

  get filterConditions() {
    return DashboardModule.filterConditions
  }

  set filterConditions(value: IFilterConditions) {
    DashboardModule.SetFilterConditions(value)
  }

  private handleSetLineChartData(type: string) {
    this.lineChartData = lineChartData[type]
  }

  private handleDateSelected(date: string) {
    this.$message.success(`已选择 ${date}，其他图表已更新显示该日期数据`)
  }

  private handleDateUnselected() {
    this.$message.info('已取消选择，显示全部数据')
  }

  private handleFilterChange(conditions: IFilterConditions) {
    DashboardModule.SetFilterConditions(conditions)
    this.$message.success('筛选条件已更新')
  }

  private handleFilterReset() {
    DashboardModule.ResetFilterConditions()
    this.$message.info('筛选条件已重置')
  }

  private clearSelectedDate() {
    DashboardModule.SetSelectedDate(null)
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

  .selected-date-info {
    margin-bottom: 16px;
  }

  .chart-wrapper {
    background: #fff;
    padding: 16px 16px 0;
    margin-bottom: 32px;
  }

  .chart-tip {
    padding: 8px 16px 16px;
    text-align: center;
  }
}

@media (max-width:1024px) {
  .chart-wrapper {
    padding: 8px;
  }
}
</style>
