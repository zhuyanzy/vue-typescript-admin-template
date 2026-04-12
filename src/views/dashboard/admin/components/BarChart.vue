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

// 模拟数据 - 按日期组织
const mockDataByDate: { [key: string]: { pageA: number; pageB: number; pageC: number } } = {
  Mon: { pageA: 79, pageB: 80, pageC: 30 },
  Tue: { pageA: 52, pageB: 52, pageC: 52 },
  Wed: { pageA: 200, pageB: 200, pageC: 200 },
  Thu: { pageA: 334, pageB: 334, pageC: 334 },
  Fri: { pageA: 390, pageB: 390, pageC: 390 },
  Sat: { pageA: 330, pageB: 330, pageC: 330 },
  Sun: { pageA: 220, pageB: 220, pageC: 220 }
}

@Component({
  name: 'BarChart'
})
export default class extends mixins(ResizeMixin) {
  @Prop({ default: 'chart' }) private className!: string
  @Prop({ default: '100%' }) private width!: string
  @Prop({ default: '300px' }) private height!: string

  // 当前选中的日期
  private selectedDate: string | null = null

  mounted() {
    this.$nextTick(() => {
      this.initChart()
      this.setupChartClick()
    })
  }

  beforeDestroy() {
    if (!this.chart) {
      return
    }
    this.chart.dispose()
    this.chart = null
  }

  // 监听 store 中选中日期的变化
  @Watch('selectedDate')
  private onSelectedDateChange(newVal: string | null) {
    if (this.chart) {
      // 高亮选中的柱状图
      this.chart.dispatchAction({
        type: 'downplay',
        seriesIndex: 0
      })
      if (newVal) {
        const dataIndex = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(newVal)
        if (dataIndex !== -1) {
          this.chart.dispatchAction({
            type: 'highlight',
            seriesIndex: 0,
            dataIndex: dataIndex
          })
        }
      }
    }
  }

  private initChart() {
    this.chart = echarts.init(this.$el as HTMLDivElement, 'macarons')
    this.chart.setOption({
      title: {
        text: '周访问量统计（点击柱状图查看详情）',
        left: 'center',
        textStyle: {
          fontSize: 14,
          fontWeight: 'normal'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        formatter: (params: any) => {
          let result = `<strong>${params[0].name}</strong><br/>`
          params.forEach((item: any) => {
            result += `${item.marker} ${item.seriesName}: ${item.value}<br/>`
          })
          result += '<br/><span style="color: #409EFF;">点击查看详情</span>'
          return result
        }
      },
      grid: {
        top: 50,
        left: '2%',
        right: '2%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: [{
        type: 'category',
        data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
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
        animationDuration,
        emphasis: {
          focus: 'series'
        }
      }, {
        name: 'pageB',
        type: 'bar',
        stack: 'vistors',
        data: [80, 52, 200, 334, 390, 330, 220],
        animationDuration,
        emphasis: {
          focus: 'series'
        }
      }, {
        name: 'pageC',
        type: 'bar',
        stack: 'vistors',
        data: [30, 52, 200, 334, 390, 330, 220],
        animationDuration,
        emphasis: {
          focus: 'series'
        }
      }]
    })
  }

  // 设置图表点击事件
  private setupChartClick() {
    if (!this.chart) return

    this.chart.on('click', (params: any) => {
      if (params.componentType === 'series') {
        const clickedDate = params.name
        
        // 如果点击的是已选中的日期，则取消选中
        if (this.selectedDate === clickedDate) {
          this.selectedDate = null
          DashboardModule.SetSelectedDate(null)
        } else {
          this.selectedDate = clickedDate
          DashboardModule.SetSelectedDate(clickedDate)
        }

        // 触发事件通知父组件
        this.$emit('chart-click', {
          date: this.selectedDate,
          data: this.selectedDate ? mockDataByDate[this.selectedDate] : null
        })
      }
    })
  }

  // 根据筛选条件更新图表数据
  public updateData(filters: any) {
    if (!this.chart) return

    // 模拟根据筛选条件更新数据
    let multiplier = 1
    if (filters.businessLine === 'technology') multiplier = 1.2
    else if (filters.businessLine === 'finance') multiplier = 0.8

    const baseData = [79, 52, 200, 334, 390, 330, 220]
    const newData = baseData.map(val => Math.round(val * multiplier))

    this.chart.setOption({
      series: [
        { data: newData },
        { data: newData.map(v => Math.round(v * 1.1)) },
        { data: newData.map(v => Math.round(v * 0.4)) }
      ]
    })
  }
}
</script>
