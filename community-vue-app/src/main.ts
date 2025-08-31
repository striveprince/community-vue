import './style.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import loggerPlugin from './plugins/logger'
import piniaLoggerPlugin from './plugins/piniaLogger'

const app = createApp(App)
const pinia = createPinia()

// 注册Pinia日志插件
pinia.use(piniaLoggerPlugin)

// 注册Vue日志插件
app.use(loggerPlugin)
app.use(pinia)
app.use(router)

// 全局错误处理
app.config.errorHandler = (error, instance, info) => {
  const componentName = instance?.$options.name || 'UnknownComponent'
  console.error('Global error handler:', error, componentName, info)
}

app.mount('#app')
