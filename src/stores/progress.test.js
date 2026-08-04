import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProgressStore } from './progress.js'

describe('进度 store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('初始状态为空', () => {
    const store = useProgressStore()
    expect(store.completedLessons).toEqual([])
    expect(store.disclaimerAccepted).toBe(false)
  })

  it('能标记完成/取消完成并持久化', () => {
    const store = useProgressStore()
    store.toggleLessonComplete('m1-l1', true)
    expect(store.isLessonCompleted('m1-l1')).toBe(true)
    expect(store.totalCompleted(['m1-l1', 'm1-l2'])).toBe(1)

    // 新 store 实例应从 localStorage 恢复
    const store2 = useProgressStore()
    expect(store2.isLessonCompleted('m1-l1')).toBe(true)

    store2.toggleLessonComplete('m1-l1', false)
    expect(store2.isLessonCompleted('m1-l1')).toBe(false)
  })

  it('记录测验成绩', () => {
    const store = useProgressStore()
    store.recordQuizScore('m1-l1', 3, 3)
    expect(store.getQuizScore('m1-l1')).toMatchObject({ score: 3, total: 3 })
  })

  it('接受免责声明后持久化', () => {
    const store = useProgressStore()
    store.acceptDisclaimer()
    expect(useProgressStore().disclaimerAccepted).toBe(true)
  })
})
