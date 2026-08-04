import { describe, it, expect } from 'vitest'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './HomeView.vue'
import LessonView from './LessonView.vue'
import GlossaryView from './GlossaryView.vue'
import QuizReviewView from './QuizReviewView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/lesson/:id', component: LessonView, props: true },
    { path: '/glossary', component: GlossaryView },
    { path: '/quiz-review', component: QuizReviewView }
  ]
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
    expect(el.textContent).toContain('开盘价')
    expect(el.textContent).toContain('小测验')
    expect(el.querySelectorAll('svg').length).toBeGreaterThan(0)
    app.unmount()
  })

  it('词典页渲染词条', async () => {
    const { el, app } = mountView(GlossaryView)
    expect(el.textContent).toContain('术语词典')
    expect(el.textContent).toContain('市盈率')
    app.unmount()
  })

  it('测验回顾页空状态正常', async () => {
    const { el, app } = mountView(QuizReviewView)
    expect(el.textContent).toContain('还没有测验记录')
    app.unmount()
  })
})
