# 股票小白学堂 · 项目说明文档

> 版本：v1.0 ｜ 技术栈：Vue 3 + Vite + JavaScript
> 定位：面向零基础用户的 A 股入门知识学习网站

---

## 1. 项目概述

「股票小白学堂」是一个纯前端静态学习网站，用大白话 + 可视化图表 + 小测验，帮助对股票一窍不通的普通人建立 A 股基础知识框架。全站内容**仅供学习参考，不构成任何投资建议**。

### 核心数据
- 7 大学习模块，共 **32 节课**
- 47 个术语词典词条（支持别名）
- 每节课固定结构：学习目标 → 图文讲解 → 示例图 → 小测验 → 小结

### 已确认的产品决策
| 决策项 | 结论 |
|---|---|
| 市场范围 | 只讲 A 股（红涨绿跌、沪深北交易所规则） |
| 功能范围 | 纯学习 + 小测验（无模拟盘、无实时行情） |
| 行情数据 | 全部使用静态 SVG 示例图 |
| 进度存储 | localStorage 本地保存 |
| 学习形式 | 图文 + 测验 |
| 技术栈 | Vue 3 (Composition API) + JavaScript |

---

## 2. 功能清单

1. **学习路径**：首页展示总进度与「继续学习」入口；课程列表按模块组织章节与完成状态。
2. **章节学习页**：左侧章节导航（含完成标记），右侧正文 + 图表 + 小测验 + 小结；支持「完成本节」与上一节/下一节跳转。
3. **小测验**：每节 3~7 题，提交后即时对错反馈 + 答案解析，可重新作答；成绩本地保存。
4. **术语词典**：47 个词条，支持搜索；正文中 `[[术语]]` 高亮，点击弹出「解释 + 生活类比 + 相关词」。
5. **进度追踪**：已学章节、测验成绩、免责声明状态，全部持久化到 localStorage。
6. **合规**：首次访问免责声明弹窗、页脚免责声明、风险教育独立成模块（模块六）。

---

## 3. 页面与路由

| 路由 | 页面 | 说明 |
|---|---|---|
| `/` | 首页 HomeView | Hero + 总进度 + 7 模块卡片 + 学习前须知 |
| `/courses` | 课程列表 CourseListView | 全部模块与章节、完成状态 |
| `/lesson/:id` | 章节学习页 LessonView | 核心学习页面 |
| `/glossary` | 术语词典 GlossaryView | 搜索 + 词条卡片 |
| `/quiz-review` | 测验回顾 QuizReviewView | 历史测验成绩 |
| 其他 | 重定向 `/` | 404 兜底 |

---

## 4. 技术架构

```
index.html
src/
├── main.js                 # 入口：createApp + Pinia + Router
├── App.vue                 # 顶栏导航 / 页脚 / 免责声明弹窗
├── router/index.js         # 路由定义
├── stores/progress.js      # Pinia 进度 store（localStorage 持久化）
├── data/
│   ├── courses.js          # 模块聚合、章节查询、前后章导航
│   ├── glossary.js         # 术语词典 + 别名 + 搜索
│   └── modules/module1~7.js # 7 个模块的课程内容
├── components/
│   ├── RichText.vue        # 解析 [[术语]] 并渲染
│   ├── GlossaryTerm.vue    # 术语高亮 + 弹出卡片
│   ├── LessonBlocks.vue    # 按块类型渲染课程正文
│   ├── KLineChart.vue      # 静态 K 线（蜡烛图）SVG
│   ├── LineChart.vue       # 折线图（均线/分时图）SVG
│   ├── QuizCard.vue        # 测验组件
│   └── ProgressBar.vue     # 进度条
├── views/                  # 5 个页面视图
└── assets/styles/          # 全局 SCSS（main.scss 入口 + _variables/_base/_utilities partials）
```

### 数据流
- 课程内容 = 静态 JS 数据（`src/data/modules/`），无网络请求；
- 进度状态由 Pinia store 管理，任何变更立即写入 localStorage（key: `stock-beginner-progress-v1`）；
- 页面通过 `getLessonById / getModuleOfLesson / getPrevNextLesson` 等工具函数查询数据。

---

## 5. 课程内容数据格式（重要：维护必读）

每节课（lesson）数据结构：

```js
{
  id: 'm1-l1',              // 全局唯一
  title: '什么是股票',
  objectives: ['...'],      // 学习目标（字符串数组）
  blocks: [ /* 内容块数组，见下 */ ],
  quiz: [
    { q: '题目', options: ['A','B','C','D'], answer: 1, explain: '答案解析' }
  ],
  summary: ['...']          // 小结要点
}
```

### 内容块（blocks）支持类型
| type | 字段 | 说明 |
|---|---|---|
| `p` | text | 段落，支持 `[[术语]]` 引用 |
| `h2` | text | 小节标题 |
| `list` | items[] | 无序列表 |
| `analogy` | title, text | 生活类比卡片（黄底） |
| `tip` | title, text | 新手提醒卡片（红底） |
| `table` | headers[], rows[][] | 表格 |
| `chart` | kind, data, caption | 图表（见下） |

### 图表块
```js
{ type: 'chart', kind: 'kline', caption: '...', data: { candles: [{ o: 10, h: 10.8, l: 9.7, c: 10.5 }] } }
{ type: 'chart', kind: 'line', caption: '...', data: { xLabels: [...], series: [{ name, points: [...] }] } }
```
- `kline`：K 线蜡烛图（红涨绿跌），`o/h/l/c` = 开/高/低/收；
- `kline-shapes`：多根独立 K 线形态展示（同 kline 数据结构）；
- `line`：折线图，支持多序列（均线、分时图）。

### 术语引用
正文/列表/表格/测验中可用 `[[词条名]]` 引用词典词条（支持别名，如 `[[均线]]`、`[[PE]]`）。保存后运行 `npm test` 会自动校验所有引用必须存在于词典。

---

## 6. 开发指南

### 常用命令
```bash
npm install        # 安装依赖
npm run dev        # 开发服务器 http://localhost:5173
npm run build      # 生产构建到 dist/
npm run preview    # 预览生产构建
npm test           # 运行全部测试（内容完整性 + 进度存储 + 页面渲染）
```

### 新增一节课程
1. 在对应 `src/data/modules/moduleN.js` 的 `lessons` 数组追加对象（id 用 `mN-lX`）；
2. 用 `blocks` 组织内容，正文里用 `[[术语]]` 引用词典词条；
3. 写 3~7 道测验题，`answer` 为正确选项下标；
4. 运行 `npm test` 校验（自动检查 id 唯一、字段齐全、答案越界、术语引用存在）。

### 新增词典词条
在 `src/data/glossary.js` 追加 `{ term, short, analogy, related[], aliases? }`。注意 `related` 里的词必须也是词典中的词条（或别名）。

---

## 7. 测试

- 测试框架：Vitest（jsdom 环境，`vite.config.js` 中配置）。
- 测试文件：
  - `src/data/courses.test.js`：课程内容完整性（id 唯一、字段齐全、答案范围、术语引用、关联词校验、风险教育必学）；
  - `src/stores/progress.test.js`：进度 store 与 localStorage 持久化；
  - `src/views/views.smoke.test.js`：5 个页面的渲染冒烟测试（含 SVG 图表渲染）。
- 规则：**任何内容或代码改动后必须 `npm test` 通过**。

---

## 8. 部署

本项目是纯静态站点，构建产物在 `dist/`，可直接部署到：
- Vercel / Netlify（build: `npm run build`，output: `dist`）；
- 任意静态服务器 / Nginx；
- 路由为 hash 模式（`createWebHashHistory`），且 `vite.config.js` 设了 `base: './'`（相对路径打包）。因此子路径部署（如 GitHub Pages）无需服务端回退，刷新/直达任意子路由均不 404。

---

## 9. 合规要求（红线）

1. 全站内容不得构成投资建议：不荐股、不荐基金、不承诺收益、不提供买卖指令；
2. 免责声明必须保留（首页「学习前须知」+ 首次访问弹窗 + 页脚）；
3. 风险教育（模块六：杠杆、骗局、分散投资、闲钱）必须作为完整模块保留；
4. 涉及具体公司/股票一律使用虚构示例。

---

## 10. 后续迭代方向（本期明确不做）

- 模拟交易（虚拟盘）、实时行情、AI 答疑、账号体系、视频课程；
- 如需增加，需重新评估数据源、后端与合规成本。

---

## 11. 常见问题

**Q：为什么课程内容不用 Markdown？**
A：课程含交互图表、类比/提醒卡片、测验等结构化块，用 JS 数据块更易校验与渲染；正文中的 `[[术语]]` 可由测试自动校验完整性。

**Q：清除浏览器数据会丢失进度吗？**
A：会。进度保存在浏览器 localStorage，清除站点数据/换设备会重置，这是本期「本地进度」决策的预期行为。

**Q：图表为什么是静态的？**
A：已确认本期不需要实时行情，静态 SVG 免费、合规、加载快。
