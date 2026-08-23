import { describe, it, expect } from 'vitest'
import { h, nextTick } from 'vue'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory, RouterView } from 'vue-router'
import HomeView from './HomeView.vue'
import CourseListView from './CourseListView.vue'
import LessonView from './LessonView.vue'
import GlossaryView from './GlossaryView.vue'
import QuizReviewView from './QuizReviewView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/courses', component: CourseListView },
  { path: '/lesson/:id', component: LessonView, props: true },
  { path: '/glossary', component: GlossaryView },
  { path: '/quiz-review', component: QuizReviewView }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

function mountView(Component, props = {}) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const app = createApp(Component, props)
  app.use(createPinia())
  app.use(router)
  app.mount(el)
  return { el, app }
}

describe('页面渲染冒烟测试', () => {
  it('首页渲染学习路径与免责提示', async () => {
    const { el, app } = mountView(HomeView)
    expect(el.textContent).toContain('股票小白学堂')
    expect(el.textContent).toContain('学习路径')
    expect(el.textContent).toContain('只用闲钱')
    app.unmount()
  })

  it('章节页渲染正文、图表与小测验', async () => {
    const { el, app } = mountView(LessonView, { id: 'm4-l2' })
    expect(el.textContent).toContain('K线（蜡烛图）入门')
    expect(el.textContent).toContain('学完本节，你将能')
    expect(el.textContent).toContain('开盘价')
    expect(el.textContent).toContain('小测验')
    expect(el.querySelectorAll('svg').length).toBeGreaterThan(0)
    app.unmount()
  })

  it('切换课程时重置小测验作答状态，不残留上一节答案', async () => {
    const navRouter = createRouter({ history: createWebHistory(), routes })
    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp({ render: () => h(RouterView) })
    app.use(createPinia())
    app.use(navRouter)
    await navRouter.push('/lesson/m1-l1')
    await navRouter.isReady()
    app.mount(el)
    await nextTick()

    // 完成 m1-l1 的小测验：每题选第一个选项并提交
    el.querySelectorAll('.quiz-item').forEach((item) => {
      item.querySelector('.quiz-option').click()
    })
    await nextTick()
    el.querySelector('.quiz-actions .btn-primary').click()
    await nextTick()
    expect(el.querySelector('.quiz-score')).toBeTruthy() // 已提交，显示得分

    // 从 m1-l1 切到 m1-l2，LessonView 组件实例被复用
    await navRouter.push('/lesson/m1-l2')
    await nextTick()

    expect(el.querySelector('.quiz-score')).toBeNull() // 不应残留上一节得分
    expect(el.querySelector('.quiz-option.selected')).toBeNull() // 上一节选中的答案不应残留
    expect(el.querySelector('.quiz-actions .btn-primary')).toBeTruthy() // 回到可提交状态

    app.unmount()
    localStorage.clear() // 清理本测试写入的测验成绩，避免影响后续测试
  })

  it('词典页渲染词条', async () => {
    const { el, app } = mountView(GlossaryView)
    expect(el.textContent).toContain('术语词典')
    expect(el.textContent).toContain('市盈率')
    app.unmount()
  })

  it('课程列表页渲染模块与「必读」徽标，默认展开第一模块', async () => {
    const { el, app } = mountView(CourseListView)
    expect(el.textContent).toContain('全部课程')
    // 默认展开第一个模块，其内课程应可见
    expect(el.textContent).toContain('什么是股票')
    // 展开的模块显示百分比，其余模块不显示
    expect(el.querySelectorAll('.module-section.expanded').length).toBe(1)
    // 模块六（风险教育）带"必读"徽标
    expect(el.querySelector('.required-badge')).toBeTruthy()
    expect(el.textContent).toContain('风险教育')
    app.unmount()
  })

  it('测验回顾页空状态正常', async () => {
    const { el, app } = mountView(QuizReviewView)
    expect(el.textContent).toContain('还没有测验记录')
    app.unmount()
  })
})
