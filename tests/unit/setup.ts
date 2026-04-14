import { config } from '@vue/test-utils'
import ElementUI from 'element-ui'
import Vue from 'vue'
import VueRouter from 'vue-router'
import Vuex from 'vuex'
import i18n from '@/lang'

Vue.use(VueRouter)
Vue.use(Vuex)
Vue.use(ElementUI, {
  i18n: (key: string, value: string) => i18n.t(key, value)
})

config.global.Vue = Vue
config.global.plugins = [ElementUI]

config.global.mocks = {
  $t: (msg: string) => msg,
  $router: {
    push: vi.fn(),
    replace: vi.fn()
  },
  $route: {
    query: {},
    path: '/'
  }
}

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }))
})

ElementUI.Message = vi.fn()
ElementUI.MessageBox = vi.fn()
