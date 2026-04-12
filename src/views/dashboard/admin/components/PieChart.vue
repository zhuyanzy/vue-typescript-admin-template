<template>
  <div
    :class="className"
    :style="{height: height, width: width}"
  />
</template>

<script lang="ts">
import * as echarts from 'echarts'
import { Component, Prop, Watch } from 'vue-property-decorator'
import { mixins } from 'vue-class-component'
import ResizeMixin from '@/components/Charts/mixins/resize'
import { DashboardModule } from '@/store/modules/dashboard'

interface PieSeriesItem {
  value: number
  name: string
}

const dayDataMap: { [key: string]: PieSeriesItem[] } = {
  'Mon': [
    { value: 320, name: 'Industries' },
    { value: 240, name: 'Technology' },
    { value: 149, name: 'Forex' },
    { value: 100, name: 'Gold' },
    { value: 59, name: 'Forecasts' }
  ],
  'Tue': [
    { value: 380, name: 'Industries' },
    { value: 280, name: 'Technology' },
    { value: 169, name: 'Forex' },
    { value: 120, name: 'Gold' },
    { value: 69, name: 'Forecasts' }
  ],
  'Wed': [
    { value: 260, name: 'Industries' },
    { value: 200, name: 'Technology' },
    { value: 129, name: 'Forex' },
    { value: 80, name: 'Gold' },
    { value: 49, name: 'Forecasts' }
  ],
  'Thu': [
    { value: 420, name: 'Industries' },
    { value: 320, name: 'Technology' },
    { value: 189, name: 'Forex' },
    { value: 140, name: 'Gold' },
    { value: 79, name: 'Forecasts' }
  ],
  'Fri': [
    { value: 480, name: 'Industries' },
    { value: 360, name: 'Technology' },
    { value: 209, name: 'Forex' },
    { value: 160, name: 'Gold' },
    { value: 89, name: 'Forecasts' }
  ],
  'Sat': [
    { value: 200, name: 'Industries' },
    { value: 160, name: 'Technology' },
    { value: 99, name: 'Forex' },
    { value: 60, name: 'Gold' },
    { value: 39, name: 'Forecasts' }
  ],
  'Sun': [
    { value: 150, name: 'Industries' },
    { value: 120, name: 'Technology' },
    { value: 79, name: 'Forex' },
    { value: 40, name: 'Gold' },
    { value: 29, name: 'Forecasts' }
  ]
}

const defaultPieData: PieSeriesItem[] = [
  { value: 320, name: 'Industries' },
  { value: 240, name: 'Technology' },
  { value: 149, name: 'Forex' },
  { value: 100, name: 'Gold' },
  { value: 59, name: 'Forecasts' }
]

@Component({
  name: 'PieChart'
})
export default class extends mixins(ResizeMixin) {
  @Prop({ default: 'chart' }) private className!: string
  @Prop({ default: '100%' }) private width!: string
  @Prop({ default: '300px' }) private height!: string

  private currentData: PieSeriesItem[] = [...defaultPieData]

  get selectedDate() {
    return DashboardModule.selectedDate
  }

  @Watch('selectedDate')
  private onSelectedDateChange(date: string | null) {
    this.updateChartData(date)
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

  private initChart() {
    this.chart = echarts.init(this.$el as HTMLDivElement, 'macarons')
    this.setOptions()
  }

  private updateChartData(date: string | null) {
    if (date && dayDataMap[date]) {
      this.currentData = dayDataMap[date]
    } else {
      this.currentData = [...defaultPieData]
    }
    this.setOptions()
  }

  private setOptions() {
    if (!this.chart) return

    this.chart.setOption({
      title: {
        text: this.selectedDate ? `${this.selectedDate} 业务分布` : '业务分布概览',
        left: 'center',
        top: 0,
        textStyle: {
          fontSize: 14,
          color: '#666'
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b} : {c} ({d}%)'
      },
      legend: {
        left: 'center',
        bottom: '10',
        data: ['Industries', 'Technology', 'Forex', 'Gold', 'Forecasts']
      },
      series: [
        {
          name: 'WEEKLY WRITE ARTICLES',
          type: 'pie',
          roseType: 'radius',
          radius: [15, 95],
          center: ['50%', '38%'],
          data: this.currentData,
          animationEasing: 'cubicInOut',
          animationDuration: 2600
        }
      ]
    })
  }
}
</script>
