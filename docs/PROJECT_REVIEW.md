# 项目体检报告：问题清单与改进建议

> 生成日期：2026-08-23 ｜ 范围：全部源码、内容数据、测试、CI 配置
> 当前状态基线：`npm test` 21 个测试全部通过；`npm run build` 构建成功（JS 217.9 KB / gzip 81.8 KB）

---

## 一、存在的问题（Bug / 缺陷）及修改方法

以下按严重程度排序。**P0 = 用户可见的功能缺陷，应尽快修**；P1 = 明显缺陷，近期修；P2 = 隐患，择机修。

### P0-1 课程正文残留 Markdown 加粗语法，用户会看到字面 `**`

RichText 组件（`src/components/RichText.vue`）只解析 `[[术语]]`，不解析 `**加粗**`，但正文里写了 10 处 Markdown 加粗，学习者会直接看到一对对星号：

| 位置 | 示例 |
|---|---|
| `src/data/modules/module1.js:164` | `**收益越高，风险通常越大**` |
| `src/data/modules/module4.js:18` | `**买卖双方交易出来的**` |
| `src/data/modules/module4.js:181` | `**滞后指标**` |
| `src/data/modules/module4.js:221` | `**当天每一刻**` |
| `src/data/modules/module4.js:232` | `**当下这一刻**` |
| `src/data/modules/module5.js:16、25、77、115、123` | 共 5 处 |
| `src/data/modules/module6.js:16` | `**股票投资可能赚钱…**` |

**修改方法（二选一，推荐 A）**：
- A. 给 RichText 增加粗体解析：在现有 segments 逻辑外套一层 `/\*\*([^*]+)\*\*/` 解析，输出 `<strong>`；并在 `courses.test.js` 增加「正文不得残留未解析的 `**`」断言，防止复发；
- B. 直接删掉这 10 处的 `**`（最快但丢失强调效果）。

### P0-2 LineChart 图例背景高度是非法 SVG 表达式，图例底板失效

`src/components/LineChart.vue:56`：

```html
<rect ... height="20 + 18 * layout.lines.length" ...>
```

SVG 属性不支持算术表达式，这个字符串会被当作非法长度忽略，导致多系列折线图（如 m4-l4 均线图的 3 条均线、m4-l5 分时图、m5 金叉图）的图例背景板高度错误。

**修改方法**：在 `layout` computed 中计算 `legendH = 20 + 18 * series.length`，模板绑定 `:height="layout.legendH"`。

### P0-3 词典页副标题把 `[[术语]]` 当普通文本展示

`src/views/GlossaryView.vue:39`：

```html
<p>{{ totalCount }} 个常用股票术语 · 点击正文中的 [[术语]] 也可查看</p>
```

这里是纯文本插值，不会被 RichText 解析，用户看到的是字面的「[[术语]]」。**修改方法**：改成自然语言，如「点击正文中的高亮词即可查看解释」。

### P0-4 首页 Hero K 线面板：数据自相矛盾 + 文案不通 + 价值观瑕疵

`src/views/HomeView.vue`：
- `:93` 副标题「过期演练 · A股市场」语义不通（疑似「模拟演练」笔误）；
- `:96-97` 显示价 `¥ 12.86`、涨幅 `+2.34%`，但蜡烛数据最后一根收盘是 11.95、相对前一根仅 +1.27%，数字对不上；
- `:38-51` 12 根蜡烛**全是阳线、一路单边上涨**——放在一个反复强调「股票会亏钱」的风险教育站首页，示范效应不当。

**修改方法**：文案改为「虚拟示例 · A股市场」；价格/涨跌幅由数据推导（`heroCandles` 最后两根算出）；加入几根阴线形成有涨有跌的真实走势。

### P1-5 `objectives`（学习目标）写了 32 节课，却从未在页面渲染

所有课程的 `objectives` 字段都有完整内容（测试也在校验它，`courses.test.js:39`），README 和 `docs/PROJECT.md` 都宣传「每课：学习目标 → 图文讲解 → …」，但 `LessonView.vue` 只渲染了 blocks / summary / quiz，**目标区块根本不存在**。这是「承诺了却没做」的功能缺口。

**修改方法**：在 `lesson-body` 顶部增加「本节学习目标」卡片（样式变量 `--objectives-bg/--objectives-border` 早已定义好但闲置）；或者反向删数据、改文档。推荐前者，成本很低。

### P1-6 没有 favicon，浏览器标签页空白 + 控制台 404

`public/` 目录只有 `.nojekyll`，`index.html` 也未声明任何图标。**修改方法**：加一个 SVG favicon（如 📈 对应的内联 SVG data URI 或 `/favicon.svg`），并在 index.html 补 `<link rel="icon">`；顺手补 `og:title / og:description` 利于分享。

### P1-7 CI 构建不可复现，且部署前不跑测试

- `package-lock.json` 被 gitignore（commit afd885a：历史原因是 resolved 指向内网镜像导致 CI 失败），`.github/workflows/deploy.yml` 因此只能用 `npm install`——每次部署都重新解析依赖版本，某天上游发新版可能直接把部署搞挂；
- 工作流只有 build，**没有 `npm test` 步骤**，测试挂了照样上线。

**修改方法**：在本地用公共镜像重新生成干净 lockfile 并提交（删除 node_modules 后 `npm install`），CI 改回 `npm ci`；deploy.yml 在 Build 前加一步 `run: npm test`。

### P1-8 测验正确答案分布严重偏斜，「全选 B」能蒙对 61%

对全部 100 道题统计答案下标分布：

```
A: 30    B: 61    C: 9    D: 0
```

发现规律的用户不学也能蒙对大半，削弱测验的教育价值。**修改方法**（二选一）：
- 内容层：人工调整选项顺序，把目标分布控制在各选项 ≈ 25%（100 题 × 4 选项正好均衡）；
- 工程层：QuizCard 渲染时按 lessonId 作种子的确定性洗牌（保证回顾页字母一致需要同步洗牌逻辑，改动较大）。推荐前者，一次性工作。

### P1-9 冒烟测试自身有缺陷：路由表不全 + CourseListView 零覆盖

`src/views/views.smoke.test.js:11-16` 的测试路由缺 `/courses`，导致每次 `npm test` 刷 8 条 `[Vue Router warn]: No match found for location with path "/courses"`；同时 **CourseListView 是唯一没有任何测试覆盖的视图**。**修改方法**：routes 数组补 `{ path: '/courses', component: CourseListView }`，并新增一条冒烟用例（断言「全部课程」「必读」徽标渲染）。

### P1-10 主题「跟随系统」只在启动时生效一次

`src/stores/theme.js` 的 system 模式只在 `apply()` 时读一次 `prefers-color-scheme`，不监听 `change` 事件；系统昼夜切换后页面不会跟随。**修改方法**：store 中注册 `matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => mode === 'system' && this.apply())`，并在适当生命周期清理。

### P1-11 tip 与 analogy 两类卡片视觉完全相同

`src/components/LessonBlocks.vue:22-35` 中 `analogy` 和 `tip` 用同一组变量（`--analogy-bg/border/title`）、同一个 💡 图标，样式无法区分「生活类比」和「风险提醒」。而设计变量 `--tip-bg/--tip-border/--tip-title` 在 `_variables.scss:97-99、178-180` 定义了却没人用。**修改方法**：tip 卡片改用自己的 tip 变量 + ⚠️ 图标（红色系更契合风险提醒语义）。

### P2-12 vite.config.js 与 package.json 的遗留物

- `vite.config.js:26-30` 的 `build.rolldownOptions.devtools: {}` 是无效残留配置；
- `devDependencies` 里 `@vitejs/devtools`、`@vitejs/devtools-vite` 对应代码已注释（`vite.config.js:3-8`），属未使用依赖，拖慢安装。**修改方法**：删除该 build 配置块与两个依赖。

### P2-13 其他小问题速览

| 问题 | 位置 | 建议 |
|---|---|---|
| GlossaryTerm 弹层固定 `left:0`，靠近视口右缘会溢出；chip 是 span，键盘无法操作 | `GlossaryTerm.vue:43,56` | 按需翻转定位；改 button + `:focus-visible` |
| 免责弹窗无 Esc 关闭、无焦点管理 | `App.vue:55` | 可保持强确认设计，但建议补 focus trap |
| 折线图/蜡烛图无可访问文本 | `KLineChart.vue:59`、`LineChart.vue:43` | `<svg role="img">` 补 `aria-label`（caption 已有文字可复用） |
| 词典搜索不含 `analogy` 类比字段 | `glossary.js:347-356` | 把 analogy 加入匹配字段 |
| 「约 5 分钟」「总学时数 6」硬编码 | `LessonView.vue:68`、`HomeView.vue:164` | 按 blocks 数估算或删除 |
| 首页统计「7 大模块」硬编码 | `HomeView.vue:26` | 改 `modules.length` |

---

## 二、改进建议（按必要程度分级）

### ★★★ 高必要性（影响正确性 / 上线质量，建议本周内做）

| # | 改进项 | 理由 | 成本 |
|---|---|---|---|
| 1 | 修复 P0-1~P0-4 四个用户可见 bug | 星号、错数字、失效图例都是打开即见的缺陷，损害专业可信度 | 各 ≤ 0.5h |
| 2 | CI 增加 `npm test` 门禁 + 可复现安装 | 目前测试通过与否不影响发布，等于测试白写；依赖漂移是定时炸弹 | 0.5h |
| 3 | 平衡测验答案分布（P1-8） | 直接决定测验环节有没有教育意义；100 题一次性调整 | 2~3h |
| 4 | favicon + OG 标签 | 成本极低的门面工程，消除 404 | 0.5h |

### ★★☆ 中等必要性（体验与工程质量提升，建议近期迭代）

| # | 改进项 | 理由 | 成本 |
|---|---|---|---|
| 5 | 渲染 objectives 学习目标卡 | 兑现文档承诺，且样式变量现成；对新手「带着问题学」帮助大 | 1h |
| 6 | 路由组件懒加载（`() => import(...)`） | 目前 5 个视图 + 全部课程数据打进单个 218KB bundle；拆分后首屏更快。注：内容占大头，收益有限，优先级中 | 0.5h |
| 7 | 补齐 CourseListView 测试、消除测试告警 | 测试套件可信度 | 0.5h |
| 8 | theme 跟随系统实时切换（P1-10） | 深色用户的日常痛点 | 0.5h |
| 9 | tip/analogy 卡片视觉区分（P1-11） | 风险提醒应有更强的视觉权重，契合合规定位 | 0.5h |
| 10 | GlossaryTerm 移动端定位 + 键盘可达性 | 手机上右缘词条弹层会被裁剪；无障碍基础 | 1~2h |
| 11 | 引入 ESLint（flat config）+ lint 脚本 | 项目无任何静态检查，靠约定维护；团队协作前必备 | 1h |
| 12 | 收敛 CLAUDE.md 与 AGENTS.md 重复 | 两份规范并存已经开始分叉（63 行 vs 80 行），建议 CLAUDE.md 只留一行指向 AGENTS.md | 0.5h |

### ★☆☆ 低必要性（锦上添花，有余力再做）

| # | 改进项 | 说明 |
|---|---|---|
| 13 | 课程页目录/锚点导航 | 长课文（m4-l2 有 6 个 h2）滚动找不到位置，可做粘性 mini-TOC |
| 14 | hash 路由 → history 路由 | hash 对 SEO/分享不友好；但纯静态站若不指望搜索流量可维持现状（AGENTS.md 已确认 hash 是部署决策） |
| 15 | 词典增强：类比字段可搜、分类计数徽标、A-Z 索引 | 提升词典页实用性 |
| 16 | localStorage 版本迁移机制 | key 已带 v1 后缀，未来字段变更时写一个 migrate 函数即可，目前无需动作 |
| 17 | 图表 hover tooltip 增强 | KLineChart 已用 `<title>`，可升级为跟随鼠标的信息框 |
| 18 | Lighthouse / axe 无障碍扫描常态化 | 系统性暴露对比度、焦点等问题 |
| 19 | 课程完成时的正向反馈（彩带/进度里程碑） | 学习产品的激励设计，非必需 |

---

## 三、做得好的地方（无需改动）

- **架构干净**：数据与视图分离彻底，课程内容纯 JS 数据块，`getLessonById/getPrevNextLesson` 等查询 API 简洁；
- **测试设计合理**：内容完整性测试（id 唯一、答案越界、`[[术语]]` 引用校验、related 有效）是很聪明的内容防线，本次发现的多个问题正说明这类校验值得继续扩展（如新增 `**` 残留检查、答案分布检查）;
- **合规红线落实到位**：免责弹窗 + 页脚声明 + 首页三卡 + 模块六风险教育齐全，无荐股、无真实行情、示例全虚构；
- **主题实现规范**：CSS 变量双主题 + 首帧内联脚本防闪烁 + `color-scheme` 同步，细节到位；
- **安全习惯良好**：全文无 `v-html`，localStorage 读写均有 try/catch。

---

## 四、建议执行顺序（一句话版)

1. 先修 4 个 P0 bug（半天内）→ 2. 补 CI 测试门禁 + lockfile → 3. 调平 quiz 答案分布 → 4. favicon/objectives/theme/tip 样式等 ★★☆ 项按序推进 → 5. 其余放入 backlog。
