import { describe, it, expect } from 'vitest'
import { modules, allLessons, totalLessons, getLessonById, getModuleOfLesson } from './courses.js'
import { glossary, getGlossaryTerm } from './glossary.js'

const TERM_RE = /\[\[([^\[\]]+)\]\]/g

function collectTexts(lesson) {
  const texts = []
  for (const b of lesson.blocks) {
    if (b.text) texts.push(b.text)
    if (b.items) texts.push(...b.items)
    if (b.rows) texts.push(...b.rows.flat())
    if (b.caption) texts.push(b.caption)
  }
  for (const q of lesson.quiz) {
    texts.push(q.q, q.explain, ...q.options)
  }
  texts.push(...lesson.summary, ...lesson.objectives)
  return texts
}

describe('课程内容完整性', () => {
  it('共 7 个模块，且章节数量与总览一致', () => {
    expect(modules.length).toBe(7)
    expect(totalLessons).toBe(allLessons.length)
    expect(totalLessons).toBeGreaterThanOrEqual(24)
  })

  it('每个章节 id 唯一，且字段齐全', () => {
    const ids = new Set()
    for (const m of modules) {
      expect(m.title).toBeTruthy()
      expect(m.subtitle).toBeTruthy()
      expect(m.lessons.length).toBeGreaterThan(0)
      for (const l of m.lessons) {
        expect(ids.has(l.id)).toBe(false)
        ids.add(l.id)
        expect(l.title).toBeTruthy()
        expect(l.objectives?.length).toBeGreaterThan(0)
        expect(l.blocks?.length).toBeGreaterThan(0)
        expect(l.quiz?.length).toBeGreaterThanOrEqual(3)
        expect(l.summary?.length).toBeGreaterThan(0)
      }
    }
    expect(ids.size).toBe(totalLessons)
  })

  it('每个测验题的答案都在选项范围内', () => {
    for (const l of allLessons) {
      for (const q of l.quiz) {
        expect(q.answer, `${l.id} 题目答案越界`).toBeGreaterThanOrEqual(0)
        expect(q.answer, `${l.id} 题目答案越界`).toBeLessThan(q.options.length)
        expect(q.explain).toBeTruthy()
      }
    }
  })

  it('正文中引用的所有 [[术语]] 都在词典中', () => {
    const missing = new Set()
    for (const l of allLessons) {
      for (const text of collectTexts(l)) {
        let m
        TERM_RE.lastIndex = 0
        while ((m = TERM_RE.exec(text)) !== null) {
          if (!getGlossaryTerm(m[1])) missing.add(`${l.id}: ${m[1]}`)
        }
      }
    }
    expect([...missing]).toEqual([])
  })

  it('正文中的 **加粗** 标记必须成对闭合，且粗体内不嵌套术语', () => {
    const bad = []
    for (const l of allLessons) {
      for (const text of collectTexts(l)) {
        const count = (text.match(/\*\*/g) || []).length
        if (count % 2 !== 0) bad.push(`${l.id} 星号未成对: ${text.slice(0, 30)}…`)
        const re = /\*\*([^*]+)\*\*/g
        let m
        while ((m = re.exec(text)) !== null) {
          if (m[1].includes('[[')) bad.push(`${l.id} 粗体嵌套术语: ${m[1]}`)
        }
      }
    }
    expect(bad).toEqual([])
  })

  it('词典中每个词条的 related 关联词都存在', () => {
    for (const g of glossary) {
      for (const r of g.related || []) {
        expect(getGlossaryTerm(r), `词条「${g.term}」的关联词「${r}」不存在`).toBeTruthy()
      }
    }
  })

  it('getLessonById / getModuleOfLesson 能正确查找', () => {
    const first = allLessons[0]
    expect(getLessonById(first.id).id).toBe(first.id)
    expect(getLessonById('not-exist')).toBeNull()
    expect(getModuleOfLesson(first.id).lessons.some((l) => l.id === first.id)).toBe(true)
  })
})

describe('风险教育必学性', () => {
  it('模块六（风险教育）包含杠杆与骗局课程', () => {
    const m6 = modules.find((m) => m.id === 'm6')
    const titles = m6.lessons.map((l) => l.title).join(' ')
    expect(titles).toContain('杠杆')
    expect(titles).toContain('骗局')
  })
})
