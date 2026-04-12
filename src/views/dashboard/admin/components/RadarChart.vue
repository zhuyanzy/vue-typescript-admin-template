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

// 按日期的详细数据
const dailyData: { [key: string]: { [key: string]: number[] } } = {
  Mon: {
    'Allocated Budget': [2000, 3000, 5000, 4000, 6000, 5000],
    'Expected Spending': [1500, 4000, 6000, 5500, 5000, 4000],
    'Actual Spending': [2000, 5000, 5000, 6000, 5000, 4000]
  },
  Tue: {
    'Allocated Budget': [1800, 2800, 4800, 3800, 5800, 4800],
    'Expected Spending': [1300, 3800, 5800, 5300, 4800, 3800],
    'Actual Spending': [1800, 4800, 4800, 5800, 4800, 3800]
  },
  Wed: {
    'Allocated Budget': [2200, 3200, 5200, 4200, 6200, 5200],
    'Expected Spending': [1700, 4200, 6200, 5700, 5200, 4200],
    'Actual Spending': [2200, 5200, 5200, 6200, 5200, 4200]
  },
  Thu: {
    'Allocated Budget': [2500, 3500, 5500, 4500, 6500, 5500],
    'Expected Spending': [2000, 4500, 6500, 6000, 5500, 4500],
    'Actual Spending': [2500, 5500, 5500, 6500, 5500, 4500]
  },
  Fri: {
    'Allocated Budget': [2800, 3800, 5800, 4800, 6800, 5800],
    'Expected Spending': [2300, 4800, 6800, 6300, 5800, 4800],
    'Actual Spending': [2800, 5800, 5800, 6800, 5800, 4800]
  },
  Sat: {
    'Allocated Budget': [2600, 3600, 5600, 4600, 6600, 5600],
    'Expected Spending': [2100, 4600, 6600, 6100, 5600, 4600],
    'Actual Spending': [2600, 5600, 5600, 6600, 5600, 4600]
  },
  Sun: {
    'Allocated Budget': [2400, 3400, 5400, 4400, 6400, 5400],
    'Expected Spending': [1900, 4400, 6400, 5900, 5400, 4400],
    'Actual Spending': [2400, 5400, 5400, 6400, 5400, 4400]
  }
}

// 默认数据
const defaultData = {
  'Allocated Budget': [5000, 7000, 12000, 11000, 15000, 14000],
  'Expected Spending': [4000, 9000, 15000, 15000, 13000, 11000],
  'Actual Spending': [5500, 11000, 12000, 15000, 12000, 12000]
}

@Component({
  name: 'RadarChart'
})
export default class extends mixins(ResizeMixin) {
  @Prop({ default: 'chart' }) private className!: string
  @Prop({ default: '100%' }) private width!: string
  @Prop({ default: '300px' }) private height!: string

  // 当前选中的日期
  private selectedDate: string | null = null
  // 当前筛选条件
  private currentFilters: any = {}

  mounted() {
    this.$nextTick(() => {
      this.initChart()
    })

    // 监听 store 中的日期选择
    this.$watch(
      () => DashboardModule.selectedDate,
      (newVal) => {
        this.selectedDate = newVal
        this.updateChartData()
      }
    )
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
    this.updateChartData()
  }

  // 更新图表数据
  private updateChartData() {
    if (!this.chart) return

    let data = defaultData
    let title = '部门预算分析'

    // 如果选中了日期，显示该日期的详细数据
    if (this.selectedDate && dailyData[this.selectedDate]) {
      data = dailyData[this.selectedDate]
      title = `${this.selectedDate} 部门预算详情`
    }

    // 根据业务线调整数据
    let multiplier = 1
    if (this.currentFilters.businessLine === 'technology') {
      multiplier = 1.3
      title += ' - Technology'
    } else if (this.currentFilters.businessLine === 'finance') {
      multiplier = 0.9
      title += ' - Finance'
    }

    const adjustedData = {
      'Allocated Budget': data['Allocated Budget'].map(v => Math.round(v * multiplier)),
      'Expected Spending': data['Expected Spending'].map(v => Math.round(v * multiplier)),
      'Actual Spending': data['Actual Spending'].map(v => Math.round(v * multiplier))
    }

    this.chart.setOption({
      title: {
        text: title,
        left: 'center',
        top: 5,
        textStyle: {
          fontSize: 13,
          fontWeight: 'normal'
        }
      },
      tooltip: {
        trigger: 'item'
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
          { name: 'Sales', max: 20000 },
          { name: 'Administration', max: 25000 },
          { name: 'Information Technology', max: 25000 },
          { name: 'Customer Support', max: 25000 },
          { name: 'Development', max: 25000 },
          { name: 'Marketing', max: 25000 }
        ]
      },
      legend: {
        left: 'center',
        bottom: '5',
        data: ['Allocated Budget', 'Expected Spending', 'Actual Spending'],
        itemWidth: 10,
        itemHeight: 10,
        textStyle: {
          fontSize: 11
        }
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
        data: [
          {
            value: adjustedData['Allocated Budget'],
            name: 'Allocated Budget'
          },
          {
            value: adjustedData['Expected Spending'],
            name: 'Expected Spending'
          },
          {
            value: adjustedData['Actual Spending'],
            name: 'Actual Spending'
          }
        ],
        animationDuration: animationDuration
      }]
    }, true)
  }

  // 根据筛选条件更新数据
  public updateData(filters: any) {
    this.currentFilters = filters
    this.updateChartData()
  }
}
</script>
