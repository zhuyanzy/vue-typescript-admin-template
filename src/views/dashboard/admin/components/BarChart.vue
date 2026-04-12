<template>
  <div class="bar-chart-container">
    <div class="chart-header">
      <span class="chart-title">Weekly Visit Statistics</span>
      <el-button
        v-if="selectedDate"
        type="text"
        size="small"
        @click="clearSelection"
      >
        Clear selection: {{ selectedDate }}
      </el-button>
    </div>
    <div
      :class="className"
      :style="{height: height, width: width}"
    />
  </div>
</template>

<script lang="ts">
import * as echarts from 'echarts'
import { Component, Prop, Watch } from 'vue-property-decorator'
import { mixins } from 'vue-class-component'
import ResizeMixin from '@/components/Charts/mixins/resize'
import { DashboardModule } from '@/store/modules/dashboard'

const animationDuration = 6000

@Component({
  name: 'BarChart'
})
export default class extends mixins(ResizeMixin) {
  @Prop({ default: 'chart' }) private className!: string
  @Prop({ default: '100%' }) private width!: string
  @Prop({ default: '270px' }) private height!: string

  private chart: echarts.ECharts | null = null
  private days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  get selectedDate() {
    return DashboardModule.selectedDate
  }

  mounted() {
    this.$nextTick(() => {
      this.initChart()
    })
  }

  beforeDestroy() {
    if (!this.chart) {
      return
    }
    this.chart.dispose()
    this.chart = null
  }

  @Watch('selectedDate')
  private onSelectedDateChange() {
    this.updateChartHighlight()
  }

  private initChart() {
    this.chart = echarts.init(this.$el as HTMLDivElement, 'macarons')
    this.chart.setOption({
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      grid: {
        top: 10,
        left: '2%',
        right: '2%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [{
        type: 'category',
        data: this.days,
        axisTick: {
          alignWithLabel: true
        }
      }],
      yAxis: [{
        type: 'value',
        axisTick: {
          show: false
        }
      }],
      series: [{
        name: 'pageA',
        type: 'bar',
        stack: 'vistors',
        data: [79, 52, 200, 334, 390, 330, 220],
        animationDuration
      }, {
        name: 'pageB',
        type: 'bar',
        stack: 'vistors',
        data: [80, 52, 200, 334, 390, 330, 220],
        animationDuration
      }, {
        name: 'pageC',
        type: 'bar',
        stack: 'vistors',
        data: [30, 52, 200, 334, 390, 330, 220],
        animationDuration
      }]
    })

    this.chart.on('click', (params: any) => {
      if (params.name) {
        DashboardModule.SetSelectedDate(params.name)
      }
    })
  }

  private updateChartHighlight() {
    if (!this.chart) return

    const highlightStyles = this.days.map((day) => ({
      itemStyle: {
        color: day === this.selectedDate ? '#409EFF' : null
      }
    }))

    this.chart.setOption({
      series: [
        { data: highlightStyles.map((s, i) => ({ value: [79, 52, 200, 334, 390, 330, 220][i], ...s })) },
        { data: highlightStyles.map((s, i) => ({ value: [80, 52, 200, 334, 390, 330, 220][i], ...s })) },
        { data: highlightStyles.map((s, i) => ({ value: [30, 52, 200, 334, 390, 330, 220][i], ...s })) }
      ]
    })
  }

  private clearSelection() {
    DashboardModule.SetSelectedDate(null)
  }
}
</script>

<style lang="scss" scoped>
.bar-chart-container {
  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;

    .chart-title {
      font-size: 14px;
      font-weight: 600;
      color: #303133;
    }
  }
}
</style>
