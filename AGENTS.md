# AGENTS.md

本文件为 Codex 在此仓库中工作时必须遵守的项目规范与上下文说明。

## 项目概览

「股票小白学堂」——面向零基础用户的 A 股入门知识学习网站（纯前端静态站点）。

- **技术栈**：Vue 3（Composition API，`<script setup>`）+ JavaScript + Vite + Vue Router + Pinia + Vitest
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

## 架构要点

- 课程内容位于 `src/data/modules/module1~7.js`，以结构化 JS 数据块编写（非 Markdown）；
- 术语词典在 `src/data/glossary.js`，支持 `aliases` 别名与 `related` 关联词；
- 正文中通过 `[[词条名]]` 引用词典词条，由 `RichText.vue` / `GlossaryTerm.vue` 渲染为可点击高亮；
- 进度状态由 `src/stores/progress.js`（Pinia）管理，变更即写入 localStorage（key: `stock-beginner-progress-v1`）；
- 页面路由：`/` 首页、`/courses` 课程列表、`/lesson/:id` 章节学习、`/glossary` 词典、`/quiz-review` 测验回顾；
- 图表为静态 SVG 组件（`KLineChart.vue` 蜡烛图、`LineChart.vue` 折线图），数据在课程块内内联，禁止引入实时行情。

## 内容数据格式（维护必读）

每节课对象：`{ id, title, objectives[], blocks[], quiz[], summary[] }`

- `blocks` 支持类型：`p`（段落）、`h2`（小标题）、`list`（列表）、`analogy`（类比卡片）、`tip`（提醒卡片）、`table`（表格）、`chart`（图表，kind 为 `kline` / `kline-shapes` / `line`）；
- `quiz` 题目：`{ q, options[], answer(下标), explain }`，每节 3~7 题，`answer` 必须落在选项范围内；
- 新增章节 id 用 `mN-lX`，全局唯一。

## 开发约定

- 使用 JavaScript（**不要**擅自引入 TypeScript）；组件统一 `<script setup>` + Composition API；
- 样式使用 SCSS：全局公共样式在 `src/assets/styles/`（入口 `main.scss` + `_variables.scss` 主题变量 / `_base.scss` / `_utilities.scss`），组件专属样式放各 `.vue` 的 `<style lang="scss" scoped>`；不引入 UI 组件库；沿用设计变量（`--primary` 等）；
- 主题：light/dark 两套 CSS 变量（`:root` 与 `[data-theme="dark"]`），由 `src/stores/theme.js` 管理切换，持久化键 `stock-beginner-theme-v1`，默认跟随系统偏好；
- 内容新增/修改后**必须**运行 `npm test`，测试会自动校验：id 唯一、字段齐全、答案越界、`[[术语]]` 引用存在于词典、related 关联词有效；
- 术语词典新增词条时，`related` 中的词也必须是词典词条或别名。

## 测试

- Vitest + jsdom，测试文件位于 `src/**/*.test.js`；
- 变更任何代码或内容后运行 `npm test`，必须全部通过。

## 合规红线（不可违反）

1. 内容**不得构成投资建议**：不荐股、不荐基金、不承诺收益、不提供买卖指令；
2. 免责声明（首页须知、首次弹窗、页脚）必须保留；
3. 风险教育模块（模块六：杠杆、骗局、分散投资、闲钱）必须完整保留，不可跳过或删除；
4. 示例一律使用虚构数据，不得使用真实个股/实时行情。

## 其他

- 产品决策历史见 `docs/DESIGN.md`（已确认：A股、纯学习+测验、静态图、本地进度、图文+测验、Vue3+JS）；
- 部署：纯静态产物，路由为 hash 模式（`createWebHashHistory`）+ `vite.config.js` 相对 base（`base: './'`），子路径部署（如 GitHub Pages）无需服务端回退。
