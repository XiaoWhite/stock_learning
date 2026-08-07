import { defineStore } from 'pinia'

const STORAGE_KEY = 'stock-beginner-theme-v1'

// 用户可存 light / dark / system（跟随系统）；缺省为 system。
function loadMode() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw
  } catch (e) {
    // ignore corrupted storage
  }
  return 'system'
}

// 把 mode 解析成实际渲染的主题：system 时按浏览器 prefers-color-scheme。
// jsdom（测试环境）没有 matchMedia，此时回退为 light。
function resolveMode(mode) {
  if (mode === 'system') {
    if (typeof window === 'undefined' || !window.matchMedia) return 'light'
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return mode
}

export const useThemeStore = defineStore('theme', {
  state: () => ({ mode: loadMode() }),
  getters: {
    resolved: (s) => resolveMode(s.mode),
    isDark: (s) => resolveMode(s.mode) === 'dark'
  },
  actions: {
    // 把当前主题写入 <html data-theme="...">，并同步 color-scheme，
    // 让滚动条、表单控件、::placeholder 随主题正确配色。
    apply() {
      const theme = resolveMode(this.mode)
      const root = document.documentElement
      root.setAttribute('data-theme', theme)
      root.style.colorScheme = theme
    },
    setMode(mode) {
      this.mode = mode
      try {
        localStorage.setItem(STORAGE_KEY, mode)
      } catch (e) {
        // ignore quota errors
      }
      this.apply()
    },
    // 在 light / dark 之间切换（system 状态时切到当前解析结果的反面）。
    toggle() {
      this.setMode(this.isDark ? 'light' : 'dark')
    }
  }
})
