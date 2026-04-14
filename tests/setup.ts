import { config } from '@vue/test-utils'
import Vue from 'vue'
import ElementUI from 'element-ui'

Vue.use(ElementUI)

config.global.mocks = {
  $t: (key: string): string => key
}

config.global.stubs = {
  'router-link': true,
  'router-view': true
}
