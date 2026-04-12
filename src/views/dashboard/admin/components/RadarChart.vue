<template>
  <div class="radar-chart-container">
    <div class="chart-header">
      <span class="chart-title">Department Spending</span>
      <el-tag
        v-if="selectedDate"
        size="small"
        type="info"
        effect="light"
      >
        Filtered by: {{ selectedDate }}
      </el-tag>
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

const animationDuration = 1000

interface IRadarData {
  value: number[]
  name: string
}

@Component({
  name: 'RadarChart'
})
export default class extends mixins(ResizeMixin) {
  @Prop({ default: 'chart' }) private className!: string
  @Prop({ default: '100%' }) private width!: string
  @Prop({ default: '270px' }) private height!: string

  private chart: echarts.ECharts | null = null

  private baseData: IRadarData[] = [
    {
      value: [5000, 7000, 12000, 11000, 15000, 14000],
      name: 'Allocated Budget'
    },
    {
      value: [4000, 9000, 15000, 15000, 13000, 11000],
      name: 'Expected Spending'
    },
    {
      value: [5500, 11000, 12000, 15000, 12000, 12000],
      name: 'Actual Spending'
    }
  ]

  private dayMultipliers: { [key: string]: number[] } = {
    Mon: [0.8, 0.9, 0.7, 1.1, 0.85, 0.95],
    Tue: [0.9, 0.85, 0.95, 0.8, 1.0, 0.9],
    Wed: [1.0, 1.1, 0.85, 0.95, 1.1, 1.0],
    Thu: [1.1, 0.95, 1.15, 1.0, 0.95, 1.1],
    Fri: [1.2, 1.2, 1.3, 1.2, 1.4, 1.35],
    Sat: [0.6, 0.5, 0.4, 0.6, 0.5, 0.45],
    Sun: [0.5, 0.4, 0.35, 0.5, 0.4, 0.4]
  }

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
    this.updateChartData()
  }

  private initChart() {
    this.chart = echarts.init(this.$el as HTMLDivElement, 'macarons')
    this.chart.setOption({
      tooltip: {
        trigger: 'axis'
      },
      radar: {
        radius: '60%',
        center: ['50%', '45%'],
        splitNumber: 8,
        splitArea: {
          areaStyle: {
            color: 'rgba(127,95,132,.3)',
            opacity: 1,
            shadowBlur: 45,
            shadowColor: 'rgba(0,0,0,.5)',
            shadowOffsetX: 0,
            shadowOffsetY: 15
          }
        },
        indicator: [
          { name: 'Sales', max: 10000 },
          { name: 'Administration', max: 20000 },
          { name: 'Technology', max: 20000 },
          { name: 'Support', max: 20000 },
          { name: 'Development', max: 20000 },
          { name: 'Marketing', max: 20000 }
        ]
      },
      legend: {
        left: 'center',
        bottom: '5',
        data: ['Allocated Budget', 'Expected Spending', 'Actual Spending']
      },
      series: [{
        type: 'radar',
        symbolSize: 0,
        areaStyle: {
          shadowBlur: 13,
          shadowColor: 'rgba(0,0,0,.2)',
          shadowOffsetX: 0,
          shadowOffsetY: 10,
          opacity: 1
        },
        data: this.baseData,
        animationDuration
      }]
    })
  }

  private updateChartData() {
    if (!this.chart) return

    let filteredData = this.baseData

    if (this.selectedDate && this.dayMultipliers[this.selectedDate]) {
      const multiplier = this.dayMultipliers[this.selectedDate]
      filteredData = this.baseData.map((item) => ({
        ...item,
        value: item.value.map((v, i) => Math.round(v * multiplier[i])
      }))
    }

    this.chart.setOption({
      series: [{
        data: filteredData
      }]
    })
  }
}
</script>

<style lang="scss" scoped>
.radar-chart-container {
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
