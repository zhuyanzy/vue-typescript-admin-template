import { VuexModule, Module, Mutation, Action, getModule } from 'vuex-module-decorators'
import store from '@/store'

export interface IDashboardState {
  selectedDate: string | null
  filterConditions: IFilterConditions
}

export interface IFilterConditions {
  dateRange: Date[]
  businessLine: string
  status: string
  keyword: string
}

const defaultFilterConditions: IFilterConditions = {
  dateRange: [],
  businessLine: '',
  status: '',
  keyword: ''
}

@Module({ dynamic: true, store, name: 'dashboard' })
class Dashboard extends VuexModule implements IDashboardState {
  public selectedDate: string | null = null
  public filterConditions: IFilterConditions = { ...defaultFilterConditions }

  @Mutation
  private SET_SELECTED_DATE(date: string | null) {
    this.selectedDate = date
  }

  @Mutation
  private SET_FILTER_CONDITIONS(conditions: IFilterConditions) {
    this.filterConditions = { ...conditions }
  }

  @Mutation
  private RESET_FILTER_CONDITIONS() {
    this.filterConditions = { ...defaultFilterConditions }
  }

  @Action
  public SetSelectedDate(date: string | null) {
    this.SET_SELECTED_DATE(date)
  }

  @Action
  public SetFilterConditions(conditions: IFilterConditions) {
    this.SET_FILTER_CONDITIONS(conditions)
  }

  @Action
  public ResetFilterConditions() {
    this.RESET_FILTER_CONDITIONS()
  }
}

export const DashboardModule = getModule(Dashboard)
