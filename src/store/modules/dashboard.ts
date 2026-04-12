import { VuexModule, Module, Mutation, Action, getModule } from 'vuex-module-decorators'
import store from '@/store'

// 筛选条件接口
export interface IFilterCondition {
  dateRange: Date[]
  businessLine: string
  status: string
}

// Dashboard 状态接口
export interface IDashboardState {
  selectedDate: string | null
  filterConditions: IFilterCondition
}

// 默认筛选条件
const defaultFilterConditions: IFilterCondition = {
  dateRange: [],
  businessLine: '',
  status: ''
}

@Module({ dynamic: true, store, name: 'dashboard' })
class Dashboard extends VuexModule implements IDashboardState {
  // 当前选中的日期（用于图表联动）
  public selectedDate: string | null = null

  // 筛选条件
  public filterConditions: IFilterCondition = { ...defaultFilterConditions }

  @Mutation
  private SET_SELECTED_DATE(date: string | null) {
    this.selectedDate = date
  }

  @Mutation
  private SET_FILTER_CONDITIONS(conditions: Partial<IFilterCondition>) {
    this.filterConditions = { ...this.filterConditions, ...conditions }
  }

  @Mutation
  private RESET_FILTER_CONDITIONS() {
    this.filterConditions = { ...defaultFilterConditions }
    this.selectedDate = null
  }

  @Action
  public SetSelectedDate(date: string | null) {
    this.SET_SELECTED_DATE(date)
  }

  @Action
  public SetFilterConditions(conditions: Partial<IFilterCondition>) {
    this.SET_FILTER_CONDITIONS(conditions)
  }

  @Action
  public ResetFilterConditions() {
    this.RESET_FILTER_CONDITIONS()
  }
}

export const DashboardModule = getModule(Dashboard)
