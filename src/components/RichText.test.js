import { describe, it, expect } from 'vitest'
import { createApp, nextTick } from 'vue'
import RichText from './RichText.vue'

function renderHtml(text) {
  const el = document.createElement('div')
  const app = createApp(RichText, { text })
  app.mount(el)
  const html = el.innerHTML
  app.unmount()
  return html
}

describe('RichText 富文本解析', () => {
  it('解析 **加粗** 为 <strong>，不残留星号', async () => {
    const html = renderHtml('前缀 **重点内容** 后缀')
    await nextTick()
    expect(html).toContain('<strong>重点内容</strong>')
    expect(html).not.toContain('**')
  })

  it('解析 [[术语]] 为高亮词条', async () => {
    const el = document.createElement('div')
    const app = createApp(RichText, { text: '买 [[股票]] 当股东' })
    app.mount(el)
    await nextTick()
    expect(el.querySelector('.term-chip')?.textContent).toBe('股票')
    app.unmount()
  })

  it('术语与粗体混排时都能正确解析', async () => {
    const el = document.createElement('div')
    const app = createApp(RichText, { text: '[[基本面]]分析回答：**这家公司值不值这个价？**' })
    app.mount(el)
    await nextTick()
    expect(el.querySelector('.term-chip')?.textContent).toBe('基本面')
    expect(el.querySelector('strong')?.textContent).toBe('这家公司值不值这个价？')
    expect(el.textContent).not.toContain('**')
    app.unmount()
  })

  it('未闭合的 ** 按普通文本展示（由内容测试保证不成对标记不会上线）', async () => {
    const html = renderHtml('未闭合 **标记')
    expect(html).not.toContain('<strong>')
  })
})
