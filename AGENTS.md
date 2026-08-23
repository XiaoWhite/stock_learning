# AGENTS.md

本文件为在此仓库中工作时必须遵守的项目规范与上下文说明（已并入原 CLAUDE.md 内容，二者合一）。

## 项目概览

「股票小白学堂」——面向零基础用户的 A 股入门知识学习网站（纯前端静态站点）。全部内容仅供学习参考，不构成任何投资建议。

- **技术栈**：Vue 3（Composition API，`<script setup>`）+ JavaScript + Vite + Vue Router + Pinia + Vitest（jsdom）
- **内容**：7 大模块、32 节课、47 个术语词条，全部为静态数据，无后端、无实时行情
- **文档**：`README.md`（快速开始）、`docs/PROJECT.md`（完整项目说明）、`docs/DESIGN.md`（产品设计方案）

## 常用命令

```bash
npm install        # 安装依赖
npm run dev        # 开发服务器（http://localhost:5173）
npm run build      # 生产构建（输出 dist/）
npm run preview    # 预览生产构建
npm test           # 运行全部测试（内容完整性 + 进度存储 + 页面渲染）
```

**测试执行策略：改动内容或代码后不要自动运行 `npm test`，除非用户明确要求。** 修改完成后主动提示用户运行即可。用户可随时运行 `npm test` 校验内容合法性，测试会自动检查：章节 id 唯一、字段齐全、测验答案越界、`[[术语]]` 引用存在于词典、`related` 关联词有效、`**加粗**` 标记成对闭合。

## 架构要点

### 数据驱动的内容模型（核心）

课程内容是**结构化 JS 数据块**（非 Markdown），存放在 `src/data/modules/module1~7.js`。每节课对象：

```js
{ id: 'm1-l1', title, objectives[], blocks[], quiz[], summary[] }
```

- `blocks` 支持类型：`p` 段落、`h2` 小标题、`list` 列表、`analogy` 类比卡片（黄色）、`tip` 提醒卡片（玫红/⚠️）、`table` 表格、`chart` 图表（kind 为 `kline` / `kline-shapes` / `line`）；
- `quiz` 题目：`{ q, options[], answer(下标), explain }`，每节 3~7 题，`answer` 必须落在选项范围内；
- 新增章节 id 用 `mN-lX` 格式，全局唯一。

### `[[术语]]` 引用机制

正文（段落、列表、表格、测验、小结）中用 `[[词条名]]` 引用词典词条，支持别名（如 `[[均线]]`、`[[PE]]`）；也支持 `**加粗**` 语法。渲染链路：`RichText.vue` 解析引用与加粗 → `GlossaryTerm.vue` 渲染高亮与弹窗。词典位于 `src/data/glossary.js`，词条结构 `{ term, short, analogy, related[], aliases? }`，其中 `related` 里的词必须是词典词条或别名。**所有 `[[引用]]` 和 `related` 都由测试自动校验，引用了词典中不存在的词条会导致测试失败。**

### 数据查询层

`src/data/courses.js` 聚合 7 个模块，提供 `getLessonById`、`getModuleOfLesson`、`getPrevNextLesson`、`totalLessons`、`moduleColors`（每模块主题色）。`src/data/index.js` 统一 re-export 数据查询与词典。

### 状态与持久化

`src/stores/progress.js`（Pinia）管理学习进度：`completedLessons[]`、`quizScores{}`、`disclaimerAccepted`。任何变更立即写入 localStorage（key: `stock-beginner-progress-v1`）。清除浏览器数据/换设备会重置进度，这是预期行为。

### 路由与页面

5 个页面 + 404 兜底：

| 路由 | 页面 | 说明 |
|---|---|---|
| `/` | HomeView | 首页：进度 + 模块卡片 + 学习前须知 |
| `/courses` | CourseListView | 课程列表（模块折叠 + 完成状态） |
| `/lesson/:id` | LessonView | 章节学习页（核心），含学习目标卡、正文、小结、小测验 |
| `/glossary` | GlossaryView | 术语词典（搜索 + 分类） |
| `/quiz-review` | QuizReviewView | 测验回顾 |

路由使用 hash 模式（`createWebHashHistory`），URL 形如 `/#/lesson/m1-l1`。配合 `vite.config.js` 中 `base: './'`（相对路径打包），任意子路径（如 GitHub Pages）部署均无需服务端回退、刷新不 404。

### 图表

静态 SVG 组件（`KLineChart.vue` 蜡烛图、`LineChart.vue` 折线图），数据在课程块的 `chart` 块内内联。**禁止引入实时行情**，示例一律使用虚构数据。

### 测试文件

- `src/data/courses.test.js`：课程内容完整性（id 唯一、字段齐全、答案越界、术语引用、related 有效、加粗标记） + 风险教育必学性；
- `src/components/RichText.test.js`：`[[术语]]` / `**加粗**` 解析逻辑；
- `src/stores/progress.test.js`：进度 store 与 localStorage 持久化；
- `src/stores/theme.test.js`：主题模式解析与持久化；
- `src/views/views.smoke.test.js`：5 个页面渲染冒烟测试。

## 开发约定

- 使用 JavaScript（**不要**引入 TypeScript）；组件统一 `<script setup>` + Composition API；
- 样式使用 SCSS：全局公共样式在 `src/assets/styles/`（入口 `main.scss` + `_variables.scss` 主题变量 / `_base.scss` 基础与按钮 / `_utilities.scss` 跨组件工具类），组件专属样式放各 `.vue` 的 `<style lang="scss" scoped>`；不引入 UI 组件库；沿用设计变量（`--primary` 等），主色清爽蓝/绿，图表遵循 A 股习惯红涨绿跌；
- 主题：light/dark 两套 CSS 变量（`_variables.scss` 的 `:root` 与 `[data-theme="dark"]`），顶栏按钮切换（`src/stores/theme.js`），持久化键 `stock-beginner-theme-v1`，默认跟随系统偏好；
- 术语词典新增词条时，`related` 中的词也必须是词典词条或别名；
- 无 lint/format 脚本，代码风格靠本文件约定与已有代码惯例。

## 合规红线（不可违反）

1. 内容**不得构成投资建议**：不荐股、不荐基金、不承诺收益、不提供买卖指令；
2. 免责声明（首页须知、首次弹窗、页脚）必须保留；
3. 风险教育模块（模块六：杠杆、骗局、分散投资、闲钱）必须完整保留，不可跳过或删除；
4. 示例一律使用虚构数据，不得使用真实个股/实时行情。

## 其他

- 产品决策历史见 `docs/DESIGN.md`（已确认：A股、纯学习+测验、静态图、本地进度、图文+测验、Vue3+JS）；
- 部署：纯静态产物，路由为 hash 模式（`createWebHashHistory`）+ `vite.config.js` 相对 base（`base: './'`），子路径部署（如 GitHub Pages）无需服务端回退。
