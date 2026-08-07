import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useThemeStore } from './stores/theme.js'
import './assets/styles/main.scss'

const app = createApp(App)
app.use(createPinia())
app.use(router)
// 挂载前应用主题，避免深色用户首屏闪烁（与 index.html 内联脚本配合）
useThemeStore().apply()
app.mount('#app')
