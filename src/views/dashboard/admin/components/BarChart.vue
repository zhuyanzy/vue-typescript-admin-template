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

const animationDuration = 6000

interface BarChartData {
  categories: string[]
  series: {
    name: string
    data: number[]
  }[]
}

const defaultData: BarChartData = {
  categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  series: [
    { name: 'pageA', data: [79, 52, 200, 334, 390, 330, 220] },
    { name: 'pageB', data: [80, 52, 200, 334, 390, 330, 220] },
    { name: 'pageC', data: [30, 52, 200, 334, 390, 330, 220] }
  ]
}

@Component({
  name: 'BarChart'
})
export default class extends mixins(ResizeMixin) {
  @Prop({ default: 'chart' }) private className!: string
  @Prop({ default: '100%' }) private width!: string
  @Prop({ default: '300px' }) private height!: string
  @Prop({ default: () => defaultData }) private chartData!: BarChartData

  private currentData: BarChartData = { ...defaultData }

  get selectedDate() {
    return DashboardModule.selectedDate
  }

  @Watch('selectedDate')
  private onSelectedDateChange(date: string | null) {
    this.updateChartHighlight(date)
  }

  @Watch('chartData', { deep: true })
  private onChartDataChange(data: BarChartData) {
    this.currentData = { ...data }
    this.setOptions()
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
    this.bindClickEvent()
  }

  private setOptions() {
    if (!this.chart) return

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
        data: this.currentData.categories,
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
      series: this.currentData.series.map(item => ({
        name: item.name,
        type: 'bar',
        stack: 'vistors',
        data: item.data,
        animationDuration
      }))
    })
  }

  private bindClickEvent() {
    if (!this.chart) return

    this.chart.on('click', (params: any) => {
      if (params.componentType === 'series') {
        const clickedDate = this.currentData.categories[params.dataIndex]
        
        if (DashboardModule.selectedDate === clickedDate) {
          DashboardModule.SetSelectedDate(null)
          this.$emit('date-unselected')
        } else {
          DashboardModule.SetSelectedDate(clickedDate)
          this.$emit('date-selected', clickedDate)
        }
      }
    })
  }

  private updateChartHighlight(date: string | null) {
    if (!this.chart) return

    if (date) {
      const dateIndex = this.currentData.categories.indexOf(date)
      if (dateIndex !== -1) {
        this.chart.dispatchAction({
          type: 'highlight',
          seriesIndex: this.currentData.series.map((_, index) => index),
          dataIndex: dateIndex
        })
      }
    } else {
      this.chart.dispatchAction({
        type: 'downplay'
      })
    }
  }
}
</script>
