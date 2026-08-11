# 股票小白学堂 — 高保真设计还原文档

> 本文档供 AI 编码工具（Claude / Cursor / ChatGPT 等）使用，配合 `design-exports/` 中的 PNG 截图，逐步将现有代码改造为设计稿的高保真还原。

---

## 1. 项目现状

- **技术栈**：Vue 3 (`<script setup>`) + JavaScript + Vite + Vue Router + Pinia
- **样式**：SCSS，CSS 变量驱动 light/dark 双主题
- **入口样式**：`src/assets/styles/main.scss` → `_variables.scss` + `_base.scss` + `_utilities.scss`
- **组件**：`src/components/*.vue`，页面 `src/views/*.vue`
- **主题切换**：`src/stores/theme.js`，`<html data-theme="dark">` 切换，持久化 key `stock-beginner-theme-v1`

---

## 2. 设计 Token（替换 `_variables.scss` 全部变量）

### 2.1 Light 主题（`:root`）

```scss
:root {
  color-scheme: light;

  /* 品牌强调色 */
  --primary: #2563EB;
  --primary-light: #3B6EED;
  --primary-dark: #1D4ED8;

  /* 背景 / 卡面 / 容器 */
  --bg: #F8FAFC;
  --card: #FFFFFF;
  --header-bg: rgba(255, 255, 255, 0.92);
  --footer-bg: #FFFFFF;

  /* 文字层级 */
  --text: #0F172A;       /* 主标题 */
  --text-2: #475569;     /* 正文 */
  --text-3: #64748B;     /* 次级 / 辅助 */
  --text-muted: #64748B; /* 弱文字 */

  /* 边框 / 分隔线 */
  --border: rgba(0, 0, 0, 0.06);
  --border-strong: rgba(0, 0, 0, 0.10);
  --divider: rgba(0, 0, 0, 0.06);

  /* 强调色浅底（导航选中、标签激活等） */
  --accent-bg: rgba(37, 99, 235, 0.12);
  --accent-bg-strong: rgba(37, 99, 235, 0.20);

  /* 按钮 */
  --on-primary: #FFFFFF;
  --btn-disabled: #93C5FD;
  --btn-gradient: linear-gradient(135deg, #2563EB 0%, #3B6EED 100%);

  /* A 股红涨绿跌（内容色，两套主题共用） */
  --red: #FF3B5C;
  --green: #22C55E;
  --yellow: #FFB800;

  /* 模块强调色（7 个模块各不同，两套主题共用） */
  --m1: #2563EB;  /* 模块1 蓝色 */
  --m2: #22C55E;  /* 模块2 绿色 */
  --m3: #3B6EED;  /* 模块3 蓝紫 */
  --m4: #A854F8;  /* 模块4 紫色 */
  --m5: #ED4899;  /* 模块5 粉色 */
  --m6: #FF3B5C;  /* 模块6 红色 */
  --m7: #14B8A5;  /* 模块7 青绿 */

  /* 内容卡片背景（Tip / 表格 / 图表等） */
  --table-th-bg: #F1F5F9;
  --table-hover-bg: #F8FAFC;
  --chart-card-bg: #FFFFFF;

  /* Hero 渐变（Light 下使用柔和蓝） */
  --hero-grad-start: #2563EB;
  --hero-grad-mid: #3B6EED;
  --hero-grad-end: #60A5FA;

  /* Glow 辉光渐变 */
  --glow: linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.15) 50%, transparent 100%);
  --glow-strong: linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.35) 50%, transparent 100%);

  /* 阴影 */
  --shadow: 0 1px 3px rgba(0, 0, 0, 0.06), 0 8px 24px rgba(0, 0, 0, 0.06);
  --shadow-card: 0 2px 8px rgba(0, 0, 0, 0.06);
  --shadow-card-hover: 0 10px 30px rgba(0, 0, 0, 0.12);
  --shadow-popover: 0 12px 32px rgba(0, 0, 0, 0.16);
  --shadow-modal: 0 24px 64px rgba(0, 0, 0, 0.3);
  --shadow-glow: 0 0 20px rgba(37, 99, 235, 0.40);
  --mask: rgba(15, 23, 42, 0.55);

  /* 布局 */
  --header-h: 64px;
  --main-pad-top: 32px;
  --radius: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;
  --container-max: 1200px;
}
```

### 2.2 Dark 主题（`[data-theme="dark"]`）

```scss
[data-theme="dark"] {
  color-scheme: dark;

  --primary: #00E5FF;
  --primary-light: #33ECFF;
  --primary-dark: #00B8D4;

  --bg: #060912;
  --card: #0D1526;
  --header-bg: rgba(11, 20, 33, 0.92);
  --footer-bg: #040C14;

  --text: #F1F5F9;
  --text-2: #BFCAD6;
  --text-3: #94A3B8;
  --text-muted: #64748B;

  --border: rgba(255, 255, 255, 0.06);
  --border-strong: rgba(255, 255, 255, 0.10);
  --divider: rgba(255, 255, 255, 0.06);

  --accent-bg: rgba(0, 229, 255, 0.12);
  --accent-bg-strong: rgba(0, 229, 255, 0.20);

  --on-primary: #050A17;
  --btn-disabled: #1A3A4A;
  --btn-gradient: linear-gradient(135deg, #00E5FF 0%, #00B8D4 100%);

  /* 内容色共用 */
  --table-th-bg: rgba(255, 255, 255, 0.03);
  --table-hover-bg: rgba(255, 255, 255, 0.04);
  --chart-card-bg: #0D1526;

  --hero-grad-start: #0A1A3A;
  --hero-grad-mid: #0D2645;
  --hero-grad-end: #0A1A3A;

  --glow: linear-gradient(90deg, transparent 0%, rgba(0, 229, 255, 0.15) 50%, transparent 100%);
  --glow-strong: linear-gradient(90deg, transparent 0%, rgba(0, 229, 255, 0.35) 50%, transparent 100%);

  --shadow: 0 1px 3px rgba(0, 0, 0, 0.4), 0 8px 24px rgba(0, 0, 0, 0.4);
  --shadow-card: 0 2px 8px rgba(0, 0, 0, 0.3);
  --shadow-card-hover: 0 10px 30px rgba(0, 0, 0, 0.45);
  --shadow-popover: 0 12px 32px rgba(0, 0, 0, 0.5);
  --shadow-modal: 0 24px 64px rgba(0, 0, 0, 0.55);
  --shadow-glow: 0 0 20px rgba(0, 229, 255, 0.40);
  --mask: rgba(0, 0, 0, 0.6);
}
```

---

## 3. 页面结构与组件拆分

### 3.1 全局布局（`App.vue`）

设计稿的 Header / Footer 比现有代码复杂得多，需要重构 `App.vue`。

#### Header（ sticky 顶部导航）

```
┌─────────────────────────────────────────────────┐
│ [Logo Icon] 股票小白学堂    首页 课程 词典 回顾 [🌙] │
│ ─────────────── glow line ──────────────────── │
└─────────────────────────────────────────────────┘
```

- **Logo**：左侧图标 + 文字。图标是一个小型 K 线蜡烛图 SVG（红涨绿跌色块组合），非 emoji
- **Nav**：胶囊形按钮，当前页有 `--accent-bg` 浅色填充 + `--primary` 文字
- **Theme Toggle**：圆形/胶囊按钮，带边框，显示月亮/太阳图标
- **Header Bottom Glow**：底部 1px glow 线，使用 `--glow` 渐变

#### Footer（富页脚）

```
┌─────────────────────────────────────────────────┐
│ ─────────────── glow line ──────────────────── │
│ [Logo] 股票小白学堂         学习路径    学习资源   │
│  用大白话把股票讲明白        模块一      术语词典   │
│  零基础 A 股入门            模块二      测验回顾   │
│  仅供学习交流               ...         关于      │
│ ─────────────── divider ─────────────────────── │
│ © 2026 股票小白学堂          免责声明  隐私  联系  │
└─────────────────────────────────────────────────┘
```

- **Footer Top Glow**：顶部 glow 线，同 Header
- **Footer Main**：4 列布局（品牌列 + 3 个导航列）
- **Footer Divider**：1px 分隔线
- **Footer Bottom**：版权 + 法律链接

### 3.2 首页 HomeView.vue

```
┌─────────────────────────────────────────────────┐
│ Hero Section                                     │
│ ┌──────────────────┐ ┌────────────────────────┐ │
│ │ Badge: 零基础·A股 │ │  K 线图玻璃面板          │ │
│ │                  │ │  （红涨绿跌蜡烛图）       │ │
│ │ 大标题: 股票小白学堂│ │                        │ │
│ │ 副标题 + 描述     │ │  ┌──┐ ┌──┐ ┌──┐       │ │
│ │                  │ │  │  │ │  │ │  │       │ │ │
│ │ [继续学习] [浏览]  │ │  └──┘ └──┘ └──┘       │ │
│ │                  │ │                        │ │
│ │ 进度: 0/32 · 0%  │ │                        │ │
│ │ ▓▓▓▓▓░░░░░░░    │ │                        │ │
│ └──────────────────┘ └────────────────────────┘ │
├─────────────────────────────────────────────────┤
│ Stats: 7 模块 | 32 节课 | 47 词条 | 100% 免费     │
├─────────────────────────────────────────────────┤
│ 学习路径                                          │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐                    │
│ │ M1 │ │ M2 │ │ M3 │ │ M4 │  ...（7张卡片）       │
│ └────┘ └────┘ └────┘ └────┘                    │
├─────────────────────────────────────────────────┤
│ 学习之前请先知道                                    │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│ │ ⚠️ 会亏钱  │ │ 🚫 不荐股  │ │ 🧊 只用闲钱 │         │
│ └──────────┘ └──────────┘ └──────────┘         │
└─────────────────────────────────────────────────┘
```

**关键变化：**
- Hero 改为**左右分栏**（左文字右K线图），现有代码是全宽渐变块
- 新增 **Stats 统计栏**（4 列数字 + 标签）
- Module 卡片增加**左上角渐变徽章**（数字 + 模块色渐变背景）
- Note 卡片增加**左侧彩色描边**（黄/红/青）
- 模块色用 CSS 变量 `--m1` ~ `--m7`

### 3.3 课程列表页 CourseListView.vue

```
┌─────────────────────────────────────────────────┐
│ 面包屑: 首页 / 课程                                │
│ 大标题: 学习路径                                    │
│ 副标题: 7 大模块 · 32 节课                         │
├─────────────────────────────────────────────────┤
│ Module 1（展开状态）                               │
│ ┌─[01]── 模块标题 ── 4节 ─ 进度条 ──→│            │
│ │  ├ Lesson 1  [已完成 ✓]                       │
│ │  ├ Lesson 2  [已完成 ✓]                       │
│ │  ├ Lesson 3  [进行中 ▶]  ← 当前               │
│ │  └ Lesson 4  [未开始 ○]                       │
│ ├─────────────────────────────────┤            │
│ Module 2（折叠状态）                               │
│ ┌─[02]── 模块标题 ── 5节 ─ 进度条 ──→│            │
│ ...（7 个模块）                                    │
└─────────────────────────────────────────────────┘
```

**关键变化：**
- 模块卡片改为**列表展开式**（第一个展开显示课程列表）
- 当前正在学习的课程用 `--accent-bg` + `--primary` 描边高亮
- 模块徽章用渐变背景 + 白色数字
- 每个模块卡片左侧有对应模块色的描边

### 3.4 章节学习页 LessonView.vue

```
┌─────────────────────────────────────────────────┐
│ 面包屑: 课程 / 模块一 / 第1节                       │
│ 大标题: 什么是股票                                   │
│ Meta: 5分钟 · 入门                                  │
├─────────────────────────────────────────────────┤
│ ┌─ 📌 Tip 卡片 ─────────────────────────────┐    │
│ │ 投资有风险...                              │    │
│ └──────────────────────────────────────────┘    │
│                                                  │
│ 正文段落（支持 [[术语]] 高亮）                       │
│                                                  │
│ ┌─ 对比表格 ────────────────────────────────┐    │
│ │ 项目 │ A股 │ 港股 │ 美股                    │    │
│ │ 交易T│ T+1 │ T+0 │ T+0                    │    │
│ └──────────────────────────────────────────┘    │
│                                                  │
│ ┌─ 迷你图表（K线/折线）──────────────────────┐    │
│ │ [SVG 蜡烛图 / 折线图]                      │    │
│ └──────────────────────────────────────────┘    │
│                                                  │
│ ┌─ 小测验 ──────────────────────────────────┐    │
│ │ Q: 以下哪个说法正确？                       │    │
│ │ ○ A. 股票一定赚钱                          │    │
│ │ ○ B. 股票可能亏损                          │    │
│ │ ○ C. ...                                   │    │
│ │                       [提交答案]            │    │
│ └──────────────────────────────────────────┘    │
│                                                  │
│ [← 上一节]                          [下一节 →]   │
└─────────────────────────────────────────────────┘
```

**关键变化：**
- Tip/表格/图表/测验卡片改为**白色卡片 + 阴影 + 圆角**，现有代码偏扁平
- 测验选项用**胶囊形**，选中时有 `--accent-bg` + `--primary` 描边
- 提交按钮用渐变背景 `--btn-gradient` + 白色文字
- 上下页按钮用 ghost 风格

### 3.5 词典页 GlossaryView.vue

```
┌─────────────────────────────────────────────────┐
│ 面包屑: 首页 / 术语词典                              │
│ 大标题: 术语词典                                    │
│ 副标题: 47 个词条                                    │
├─────────────────────────────────────────────────┤
│ ┌─ 🔍 搜索框 ────────────────────────────────┐    │
│ │ 搜索术语...                                │    │
│ └──────────────────────────────────────────┘    │
│ [全部] [基础] [交易] [分析] [风险]  ← 分类标签       │
├─────────────────────────────────────────────────┤
│ ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│ │ 词条名     │ │ 词条名     │ │ 词条名     │         │
│ │ 释义...   │ │ 释义...   │ │ 释义...   │         │
│ │ [标签]    │ │ [标签]    │ │ [标签]    │         │
│ └──────────┘ └──────────┘ └──────────┘         │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│ │ ...       │ │ ...       │ │ ...       │         │
│ └──────────┘ └──────────┘ └──────────┘         │
└─────────────────────────────────────────────────┘
```

### 3.6 测验回顾页 QuizReviewView.vue

```
┌─────────────────────────────────────────────────┐
│ 面包屑: 首页 / 测验回顾                              │
│ 大标题: 测验回顾                                    │
├─────────────────────────────────────────────────┤
│ ┌─ Score 卡片 ──────────────────────────────┐   │
│ │   ╭───╮                                    │   │
│ │   │85% │  ← 分数环（渐变描边）               │   │
│ │   ╰───╯                                    │   │
│ │ 正确: 25   错误: 5   正确率: 83%            │   │
│ │                          [再测一次]          │   │
│ └──────────────────────────────────────────┘   │
├─────────────────────────────────────────────────┤
│ ┌─ 回顾项 1 ────────────────────────────────┐   │
│ │ Q: 原题...                                 │   │
│ │ ✓ A. 正确答案（绿色）                       │   │
│ │ ✗ B. 你选的（红色删除线）                    │   │
│ │ 💡 解析...                                 │   │
│ └──────────────────────────────────────────┘   │
│ ┌─ 回顾项 2 ────────────────────────────────┐   │
│ │ ...                                        │   │
│ └──────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

---

## 4. 关键样式规范

### 4.1 排版

| 用途 | 字号 | 字重 | 行高 |
|------|------|------|------|
| 页面大标题 H1 | 32px | 700 | 1.3 |
| 章节标题 H2 | 22px | 600 | 1.4 |
| 卡片标题 H3 | 18px | 600 | 1.4 |
| 正文 | 15px | 400 | 1.7 |
| 辅助文字 | 13px | 400 | 1.5 |
| 标签/徽章 | 12px | 600 | 1.2 |
| 数字统计 | 28px | 800 | 1.2 |

### 4.2 间距

- 容器最大宽度：`1200px`（设计稿比现有 `1080px` 更宽）
- 容器内边距：`0 24px`（移动端 `0 16px`）
- 区块间距：`36px` ~ `48px`
- 卡片内边距：`20px` ~ `24px`
- 卡片间距（grid gap）：`16px`

### 4.3 圆角

- 卡片：`var(--radius-lg)` = 16px
- 按钮/标签/胶囊：999px
- 输入框：`var(--radius)` = 12px
- Modal：`var(--radius-xl)` = 20px

### 4.4 阴影

- 普通卡片：`var(--shadow-card)`
- Hover 卡片：`var(--shadow-card-hover)`
- 弹窗：`var(--shadow-popover)`
- 强调按钮 glow：`var(--shadow-glow)`

### 4.5 渐变按钮

```scss
.btn-gradient {
  background: var(--btn-gradient);
  color: var(--on-primary);
  box-shadow: var(--shadow-glow);
  border: none;
  border-radius: 12px;
  padding: 12px 28px;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.2s;
}
.btn-gradient:hover {
  transform: translateY(-1px);
  box-shadow: 0 0 30px rgba(37, 99, 235, 0.5);
}
```

### 4.6 Glow 线（Header/Footer 底部/顶部）

```scss
.glow-line {
  height: 1px;
  background: var(--glow);
}
.glow-line-strong {
  height: 1px;
  background: var(--glow-strong);
}
```

### 4.7 玻璃拟态面板

```scss
.glass-panel {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  backdrop-filter: blur(12px);
}
```

---

## 5. AI 工具操作指南

### 5.1 推荐工作流程

```
步骤 1 → 更新 _variables.scss（替换全部 CSS 变量）
步骤 2 → 更新 _base.scss（更新全局 reset、按钮、容器宽度）
步骤 3 → 重构 App.vue（Header + Footer）
步骤 4 → 逐页改造 5 个 View 组件
步骤 5 → 更新公共组件（ProgressBar、QuizCard 等）
步骤 6 → 运行 npm run dev 对比截图微调
```

### 5.2 给 AI 的 Prompt 模板

每个步骤使用如下 prompt 格式：

```
我正在将一个 Vue 3 项目的高保真设计稿还原为代码。

## 项目信息
- 技术栈：Vue 3 (<script setup>) + JavaScript + Vite + SCSS
- 设计规范见附件 DESIGN-SPEC.md
- 参考截图见附件 [对应页面的 PNG]

## 当前任务
[具体任务描述，如：重构 App.vue 的 Header 和 Footer]

## 约束
- 不要引入新的 npm 依赖
- 不要引入 TypeScript
- 不要引入 UI 组件库
- 保持 <script setup> + Composition API 风格
- 样式用 <style lang="scss" scoped>
- 使用 _variables.scss 中定义的 CSS 变量
- 保留免责声明、风险教育等合规内容
- 响应式：移动端可用（max-width: 860px 断点）

## 当前文件
[粘贴当前文件内容]
```

### 5.3 分步操作建议

#### Step 1: 更新变量（最优先）

把 `_variables.scss` 的全部内容替换为本文档第 2 节的代码。这是所有后续工作的基础。

**Prompt 示例：**
> 请根据 DESIGN-SPEC.md 第 2 节的设计 Token，重写 `src/assets/styles/_variables.scss` 的全部内容。保留文件头注释，替换所有 CSS 变量。

#### Step 2: 更新基础样式

更新 `_base.scss` 中的容器宽度（1080px → 1200px）、按钮样式（新增 `.btn-gradient`）等。

#### Step 3: 重构 Header + Footer

这是改动最大的部分。`App.vue` 需要从简单的 sticky header 改为设计稿的富 Header + 富 Footer。

**要点：**
- Logo 用 SVG 替换 emoji（K 线蜡烛图图标）
- Nav 用胶囊形 + active 状态
- Footer 改为 4 列布局
- Header/Footer 各加一条 glow 线

#### Step 4: 逐页改造

**推荐顺序：**
1. `HomeView.vue` — 改动最大，涉及 Hero 分栏、Stats、Module 卡片、Note 卡片
2. `CourseListView.vue` — 展开式列表
3. `LessonView.vue` — 卡片化内容
4. `GlossaryView.vue` — 搜索 + 标签 + 网格
5. `QuizReviewView.vue` — 分数环 + 回顾项

每页改造时，同时传入：
- `DESIGN-SPEC.md`（设计规范）
- 对应页面的 Dark + Light 两张 PNG 截图
- 当前 `.vue` 文件代码

#### Step 5: 更新公共组件

- `ProgressBar.vue` — 进度条改用渐变填充
- `QuizCard.vue` — 选项胶囊化 + 提交按钮渐变
- `KLineChart.vue` / `LineChart.vue` — SVG 配色适配新变量

### 5.4 验证方法

每完成一个页面：

```bash
npm run dev     # 启动开发服务器
npm test        # 确保测试通过
```

然后在浏览器中对比：
- 打开 `http://localhost:5173`
- 切换 light / dark 主题
- 与 `design-exports/` 中的 PNG 截图逐区域对比

### 5.5 注意事项

1. **内容色不变**：红涨绿跌（`--red` / `--green`）、7 个模块色（`--m1` ~ `--m7`）在 light/dark 间保持一致
2. **合规红线**：免责声明、风险教育卡片、不荐股声明必须保留
3. **术语高亮**：`[[词条名]]` 引用系统不变，只改 `GlossaryTerm.vue` 的视觉样式
4. **图表数据**：K 线/折线图数据在课程块内内联，不引入实时行情
5. **localStorage key** 不变：`stock-beginner-progress-v1`、`stock-beginner-theme-v1`
6. **路由不变**：`/`、`/courses`、`/lesson/:id`、`/glossary`、`/quiz-review`
7. **hash 路由**：`createWebHashHistory` 保持不变

---

## 6. 文件清单

| 文件 | 操作 | 优先级 |
|------|------|--------|
| `src/assets/styles/_variables.scss` | 全量替换 | P0 |
| `src/assets/styles/_base.scss` | 修改容器/按钮 | P0 |
| `src/assets/styles/_utilities.scss` | 新增 glow/glass 工具类 | P1 |
| `src/App.vue` | 重构 Header + Footer | P0 |
| `src/views/HomeView.vue` | 重构 Hero + Stats + Module + Notes | P0 |
| `src/views/CourseListView.vue` | 改为展开式列表 | P1 |
| `src/views/LessonView.vue` | 卡片化内容布局 | P1 |
| `src/views/GlossaryView.vue` | 搜索 + 标签 + 网格 | P1 |
| `src/views/QuizReviewView.vue` | 分数环 + 回顾项 | P2 |
| `src/components/ProgressBar.vue` | 渐变填充 | P2 |
| `src/components/QuizCard.vue` | 胶囊选项 + 渐变按钮 | P2 |
| `src/components/KLineChart.vue` | 配色适配 | P3 |
| `src/components/LineChart.vue` | 配色适配 | P3 |
| `src/components/GlossaryTerm.vue` | 高亮样式适配 | P3 |
