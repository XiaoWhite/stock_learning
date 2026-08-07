# 📈 股票小白学堂 · 零基础 A 股入门学习网站

面向零基础用户的 A 股入门知识学习网站：7 大模块、32 节课，每课图文讲解 + 小测验，先懂风险，再谈收益。

> 本网站内容仅供学习参考，不构成任何投资建议。

## 功能

- **学习路径**：7 大模块 32 节课，每课「学习目标 → 图文讲解 → 示例图 → 小测验 → 小结」
- **静态图表**：K线（蜡烛图）、均线、分时图等 SVG 示意图，无需实时行情
- **术语词典**：47 个词条，正文术语高亮可点击查看解释与类比
- **小测验**：即时反馈 + 答案解析，支持重做
- **进度追踪**：localStorage 本地保存已学章节与测验成绩

## 技术栈

Vue 3 (Composition API) · Vite · Vue Router · Pinia · Vitest · SCSS（CSS 变量双主题，支持 light/dark 切换）

## 快速开始

```bash
npm install        # 安装依赖
npm run dev        # 启动开发服务器 http://localhost:5173
npm run build      # 生产构建到 dist/
npm run preview    # 预览生产构建
npm test           # 运行测试（内容完整性 + 进度存储 + 页面渲染）
```

## 目录结构

```
src/
├── data/               # 课程内容（7 个模块）与术语词典
│   ├── courses.js      # 模块聚合与查询工具
│   ├── glossary.js     # 47 个术语词条（含别名）
│   └── modules/        # module1~7 课程内容
├── components/         # RichText / GlossaryTerm / KLineChart / LineChart / QuizCard / LessonBlocks / ProgressBar
├── views/              # Home / CourseList / Lesson / Glossary / QuizReview
├── stores/             # Pinia stores（progress 进度 / theme 主题切换）
└── router/index.js     # 路由
```

## 内容维护

课程内容以 JS 数据块编写（`src/data/modules/`），支持块类型：
`p` 段落、`h2` 小标题、`list` 列表、`analogy` 生活类比、`tip` 新手提醒、`table` 表格、`chart` 图表。
正文中使用 `[[术语]]` 引用词典词条，保存后运行 `npm test` 会自动校验所有引用是否存在于词典。

## 免责声明

本站所有内容仅为股票基础知识教学，不构成任何投资建议，不推荐任何个股或基金。
投资有风险，入市需谨慎。
