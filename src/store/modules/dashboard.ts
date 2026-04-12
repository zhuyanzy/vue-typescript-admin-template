import { VuexModule, Module, Mutation, Action, getModule } from 'vuex-module-decorators'
import store from '@/store'

export interface IFilterConditions {
  startDate: string
  endDate: string
  businessLine: string
  status: string
}

export interface IDashboardState {
  selectedDate: string | null
  filterConditions: IFilterConditions
}

@Module({ dynamic: true, store, name: 'dashboard' })
class Dashboard extends VuexModule implements IDashboardState {
  public selectedDate: string | null = null
  public filterConditions: IFilterConditions = {
    startDate: '',
    endDate: '',
    businessLine: '',
    status: ''
  }

  @Mutation
  private SET_SELECTED_DATE(date: string | null) {
    this.selectedDate = date
  }

  @Mutation
  private SET_FILTER_CONDITIONS(conditions: Partial<IFilterConditions>) {
    this.filterConditions = { ...this.filterConditions, ...conditions }
  }

  @Mutation
  private RESET_FILTERS() {
    this.filterConditions = {
      startDate: '',
      endDate: '',
      businessLine: '',
      status: ''
    }
    this.selectedDate = null
  }

  @Action
  public SetSelectedDate(date: string | null) {
    this.SET_SELECTED_DATE(date)
  }

  @Action
  public SetFilterConditions(conditions: Partial<IFilterConditions>) {
    this.SET_FILTER_CONDITIONS(conditions)
  }

  @Action
  public ResetFilters() {
    this.RESET_FILTERS()
  }
}

export const DashboardModule = getModule(Dashboard)
