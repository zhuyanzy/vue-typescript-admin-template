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

const animationDuration = 3000

interface RadarIndicator {
  name: string
  max: number
}

interface RadarSeriesData {
  value: number[]
  name: string
}

const dayDataMap: { [key: string]: RadarSeriesData[] } = {
  'Mon': [
    { value: [5000, 7000, 12000, 11000, 15000, 14000], name: 'Allocated Budget' },
    { value: [4000, 9000, 15000, 15000, 13000, 11000], name: 'Expected Spending' },
    { value: [5500, 11000, 12000, 15000, 12000, 12000], name: 'Actual Spending' }
  ],
  'Tue': [
    { value: [6000, 8000, 13000, 12000, 16000, 15000], name: 'Allocated Budget' },
    { value: [5000, 10000, 16000, 16000, 14000, 12000], name: 'Expected Spending' },
    { value: [6500, 12000, 13000, 16000, 13000, 13000], name: 'Actual Spending' }
  ],
  'Wed': [
    { value: [4000, 6000, 11000, 10000, 14000, 13000], name: 'Allocated Budget' },
    { value: [3000, 8000, 14000, 14000, 12000, 10000], name: 'Expected Spending' },
    { value: [4500, 10000, 11000, 14000, 11000, 11000], name: 'Actual Spending' }
  ],
  'Thu': [
    { value: [7000, 9000, 14000, 13000, 17000, 16000], name: 'Allocated Budget' },
    { value: [6000, 11000, 17000, 17000, 15000, 13000], name: 'Expected Spending' },
    { value: [7500, 13000, 14000, 17000, 14000, 14000], name: 'Actual Spending' }
  ],
  'Fri': [
    { value: [8000, 10000, 15000, 14000, 18000, 17000], name: 'Allocated Budget' },
    { value: [7000, 12000, 18000, 18000, 16000, 14000], name: 'Expected Spending' },
    { value: [8500, 14000, 15000, 18000, 15000, 15000], name: 'Actual Spending' }
  ],
  'Sat': [
    { value: [3000, 5000, 10000, 9000, 13000, 12000], name: 'Allocated Budget' },
    { value: [2000, 7000, 13000, 13000, 11000, 9000], name: 'Expected Spending' },
    { value: [3500, 9000, 10000, 13000, 10000, 10000], name: 'Actual Spending' }
  ],
  'Sun': [
    { value: [2000, 4000, 9000, 8000, 12000, 11000], name: 'Allocated Budget' },
    { value: [1000, 6000, 12000, 12000, 10000, 8000], name: 'Expected Spending' },
    { value: [2500, 8000, 9000, 12000, 9000, 9000], name: 'Actual Spending' }
  ]
}

const defaultRadarData: RadarSeriesData[] = [
  { value: [5000, 7000, 12000, 11000, 15000, 14000], name: 'Allocated Budget' },
  { value: [4000, 9000, 15000, 15000, 13000, 11000], name: 'Expected Spending' },
  { value: [5500, 11000, 12000, 15000, 12000, 12000], name: 'Actual Spending' }
]

@Component({
  name: 'RadarChart'
})
export default class extends mixins(ResizeMixin) {
  @Prop({ default: 'chart' }) private className!: string
  @Prop({ default: '100%' }) private width!: string
  @Prop({ default: '300px' }) private height!: string

  private currentData: RadarSeriesData[] = [...defaultRadarData]
  private indicators: RadarIndicator[] = [
    { name: 'Sales', max: 20000 },
    { name: 'Administration', max: 20000 },
    { name: 'Information Technology', max: 20000 },
    { name: 'Customer Support', max: 20000 },
    { name: 'Development', max: 20000 },
    { name: 'Marketing', max: 20000 }
  ]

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
      this.currentData = [...defaultRadarData]
    }
    this.setOptions()
  }

  private setOptions() {
    if (!this.chart) return

    this.chart.setOption({
      title: {
        text: this.selectedDate ? `${this.selectedDate} 数据详情` : '综合数据概览',
        left: 'center',
        top: 0,
        textStyle: {
          fontSize: 14,
          color: '#666'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      radar: {
        radius: '66%',
        center: ['50%', '42%'],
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
        indicator: this.indicators
      },
      legend: {
        left: 'center',
        bottom: '10',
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
        data: this.currentData,
        animationDuration: animationDuration
      }]
    })
  }
}
</script>
