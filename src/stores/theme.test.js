import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useThemeStore } from './theme.js'

// jsdom 没有 matchMedia，因此 system 模式会解析为 light。
describe('主题 store', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
    setActivePinia(createPinia())
  })

  it('默认跟随系统（jsdom 无 matchMedia 时解析为 light）', () => {
    const store = useThemeStore()
    expect(store.mode).toBe('system')
    expect(store.resolved).toBe('light')
    expect(store.isDark).toBe(false)
  })

  it('setMode 持久化并应用到 data-theme', () => {
    const store = useThemeStore()
    store.setMode('dark')
    expect(store.mode).toBe('dark')
    expect(store.isDark).toBe(true)
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(localStorage.getItem('stock-beginner-theme-v1')).toBe('dark')
  })

  it('新实例从 localStorage 恢复用户选择', () => {
    const store = useThemeStore()
    store.setMode('dark')
    const store2 = useThemeStore()
    expect(store2.mode).toBe('dark')
    expect(store2.isDark).toBe(true)
  })

  it('toggle 在 light / dark 之间切换', () => {
    const store = useThemeStore()
    store.toggle()
    expect(store.mode).toBe('dark')
    store.toggle()
    expect(store.mode).toBe('light')
  })

  it('无效的本地存储值回退到 system', () => {
    localStorage.setItem('stock-beginner-theme-v1', 'purple')
    const store = useThemeStore()
    expect(store.mode).toBe('system')
  })
})
