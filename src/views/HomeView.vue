<script setup>
import { computed } from 'vue'
import { useProgressStore } from '../stores/progress.js'
import { modules, totalLessons } from '../data/courses.js'
import { glossary } from '../data/glossary.js'
import ProgressBar from '../components/ProgressBar.vue'

const store = useProgressStore()

// 统计区数据
const glossaryTotal = glossary.length

const done = computed(() => store.totalCompleted(allLessonIds()))
const percent = computed(() => Math.round((done.value / totalLessons) * 100))
const continueLesson = computed(() => {
  for (const m of modules) {
    for (const l of m.lessons) {
      if (!store.isLessonCompleted(l.id)) return l
    }
  }
  return modules[modules.length - 1].lessons[modules[modules.length - 1].lessons.length - 1]
})

// 统计区数据
const stats = computed(() => [
  { value: 7, label: '大模块', color: 'var(--m1)' },
  { value: totalLessons, label: '节课', color: 'var(--m2)' },
  { value: glossaryTotal, label: '术语词条', color: 'var(--m4)' },
  { value: '100%', label: '免费学习', color: 'var(--m2)' }
])

function allLessonIds() {
  return modules.flatMap((m) => m.lessons.map((l) => l.id))
}

// Hero 玻璃面板 K 线示意数据（虚构示例）：有涨有跌、震荡上行，
// 避免「只涨不跌」的错误示范；阴阳线由收盘/开盘价推导而非手工标注。
const heroCandles = [
  { o: 11.60, h: 11.80, l: 11.45, c: 11.50 },
  { o: 11.50, h: 11.65, l: 11.20, c: 11.25 },
  { o: 11.25, h: 11.55, l: 11.10, c: 11.45 },
  { o: 11.45, h: 11.70, l: 11.30, c: 11.60 },
  { o: 11.60, h: 11.75, l: 11.35, c: 11.40 },
  { o: 11.40, h: 11.50, l: 11.05, c: 11.10 },
  { o: 11.10, h: 11.35, l: 11.00, c: 11.30 },
  { o: 11.30, h: 11.55, l: 11.20, c: 11.50 },
  { o: 11.50, h: 11.85, l: 11.42, c: 11.75 },
  { o: 11.75, h: 11.95, l: 11.60, c: 11.68 },
  { o: 11.68, h: 11.90, l: 11.55, c: 11.82 },
  { o: 11.82, h: 12.05, l: 11.70, c: 11.98 }
]

const HERO_W = 520
const HERO_H = 200

// 由蜡烛数据推导渲染坐标与头部价格/涨跌幅，保证数字与图形永远一致
const heroLayout = computed(() => {
  const lows = heroCandles.map((c) => c.l)
  const highs = heroCandles.map((c) => c.h)
  const min = Math.min(...lows)
  const max = Math.max(...highs)
  const span = max - min || 1
  const y = (v) => (HERO_H - 10) - ((v - min) / span) * 160
  const slot = (HERO_W - 40) / heroCandles.length

  const items = heroCandles.map((c, i) => ({
    up: c.c >= c.o,
    wickX: 20 + slot * i + slot / 2,
    wickTop: y(c.h),
    wickBottom: y(c.l),
    bodyX: 20 + slot * i + (slot - 14) / 2,
    bodyY: y(Math.max(c.o, c.c)),
    bodyH: Math.max(Math.abs(y(c.o) - y(c.c)), 3)
  }))

  const last = heroCandles[heroCandles.length - 1]
  const prev = heroCandles[heroCandles.length - 2]
  const deltaPct = ((last.c - prev.c) / prev.c) * 100
  return {
    items,
    price: last.c.toFixed(2),
    delta: `${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(2)}%`,
    deltaUp: deltaPct >= 0
  }
})
</script>

<template>
  <div class="home">
    <!-- ============= Hero ============= -->
    <section class="hero glass-panel">
      <div class="hero-grid">
        <!-- 左：文案 + 按钮 + 进度 -->
        <div class="hero-text">
          <div class="hero-brand">股票小白学堂</div>
          <div class="hero-badge"><span class="dot" />零基础 · A股入门</div>
          <h1 class="hero-title">
            用科技的方式<br />
            <span class="title-em">读懂 A 股市场</span>
          </h1>
          <p class="hero-sub">
            7 大模块 · {{ totalLessons }} 节课 · {{ glossaryTotal }} 个术语词条，
            图文讲解 + 互动测验，先懂风险，再谈收益。
          </p>
          <div class="hero-actions">
            <RouterLink :to="`/lesson/${continueLesson.id}`" class="btn-gradient">
              继续学习
            </RouterLink>
            <RouterLink to="/courses" class="btn btn-ghost btn-lg">
              浏览全部课程
            </RouterLink>
          </div>
          <div class="hero-progress">
            <div class="progress-meta">
              <span>学习进度</span>
              <span class="progress-count">{{ done }}/{{ totalLessons }} 节 · {{ percent }}%</span>
            </div>
            <ProgressBar :percent="percent" />
          </div>
        </div>

        <!-- 右：K 线玻璃面板 -->
        <div class="hero-chart glass-panel-inner">
          <div class="chart-head">
            <div class="chart-tag">
              <div class="tag-title">虚拟示例 · K线图</div>
              <div class="tag-sub">虚构数据 · 非真实行情</div>
            </div>
            <div class="chart-price">
              <div class="price" :class="{ 'price--down': !heroLayout.deltaUp }">¥ {{ heroLayout.price }}</div>
              <div class="delta" :class="{ 'delta--down': !heroLayout.deltaUp }">{{ heroLayout.delta }}</div>
            </div>
          </div>
          <div class="chart-body">
            <svg viewBox="0 0 520 200" class="kline-svg" preserveAspectRatio="none" aria-label="K线示例">
              <!-- 网格基线 -->
              <g class="grid">
                <line x1="0" x2="520" y1="40" y2="40" />
                <line x1="0" x2="520" y1="90" y2="90" />
                <line x1="0" x2="520" y1="140" y2="140" />
                <line x1="0" x2="520" y1="180" y2="180" />
              </g>
              <!-- 蜡烛 -->
              <g v-for="(it, i) in heroLayout.items" :key="i">
                <!-- 影线 -->
                <line
                  :x1="it.wickX"
                  :x2="it.wickX"
                  :y1="it.wickTop"
                  :y2="it.wickBottom"
                  :stroke="it.up ? 'var(--red)' : 'var(--green)'"
                  stroke-width="1.5"
                />
                <!-- 实体 -->
                <rect
                  :x="it.bodyX"
                  :y="it.bodyY"
                  width="14"
                  :height="it.bodyH"
                  :fill="it.up ? 'var(--red)' : 'var(--green)'"
                  rx="1.5"
                />
              </g>
            </svg>
          </div>
          <div class="chart-foot">
            <div class="foot-cell">
              <div class="foot-label">成交额</div>
              <div class="foot-val">1.2亿</div>
            </div>
            <div class="foot-cell">
              <div class="foot-label">换手率</div>
              <div class="foot-val foot-val--green">3.45%</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============= Stats 统计栏 ============= -->
    <section class="stats glass-panel">
      <div v-for="(s, i) in stats" :key="i" class="stat-cell">
        <div class="stat-value" :style="{ color: s.color }">{{ s.value }}</div>
        <div class="stat-label">{{ s.label }}</div>
      </div>
    </section>

    <!-- ============= 学习路径 ============= -->
    <section class="modules">
      <div class="section-head">
        <div>
          <h2 class="section-title">学习路径</h2>
          <p class="section-desc">建议按顺序学习，每节课约 5~8 分钟</p>
        </div>
        <div class="section-tag">
          <span>{{ totalLessons }} 节课</span>
          <span class="dot-sep">·</span>
          <span>总学时数 6</span>
        </div>
      </div>
      <div class="module-grid">
        <RouterLink
          v-for="(m, mi) in modules"
          :key="m.id"
          :to="`/lesson/${m.lessons[0].id}`"
          class="module-card"
          :style="{ '--accent': `var(--m${mi + 1})` }"
        >
          <div class="module-top">
            <span class="module-index">0{{ mi + 1 }}</span>
            <span class="module-count">{{ m.lessons.length }} 节</span>
          </div>
          <h3>{{ m.title }}</h3>
          <p>{{ m.subtitle }}</p>
          <div class="module-foot">
            <span class="module-done">
              {{ store.totalCompleted(m.lessons.map((l) => l.id)) }}/{{ m.lessons.length }} 已完成
            </span>
            <span class="module-arrow">→</span>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- ============= 学习之前请先知道 ============= -->
    <section class="disclaimer-notes">
      <div class="section-head">
        <div>
          <h2 class="section-title">学习之前，请先知道</h2>
          <p class="section-desc">三句一定要记住的事</p>
        </div>
        <div class="section-tag section-tag--ghost">合抱之木！</div>
      </div>
      <div class="note-cards">
        <div class="note-card note-card--amber">
          <div class="note-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M12 3 L22 20 L2 20 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
              <line x1="12" y1="10" x2="12" y2="14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              <circle cx="12" cy="17" r="1.2" fill="currentColor" />
            </svg>
          </div>
          <div class="note-body">
            <h4>股票会亏钱</h4>
            <p>它不是保本理财，可能亏损甚至大幅亏损本金。先接受这个事实，再谈学习。</p>
          </div>
        </div>
        <div class="note-card note-card--red">
          <div class="note-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
              <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </div>
          <div class="note-body">
            <h4>不荐股、不荐基金</h4>
            <p>本站内容仅供学习参考，不构成任何投资建议，也不推荐任何具体个股或基金。</p>
          </div>
        </div>
        <div class="note-card note-card--cyan">
          <div class="note-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M12 3 L12 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              <path d="M5 14 L19 14 L16 21 L8 21 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            </svg>
          </div>
          <div class="note-body">
            <h4>只用闲钱</h4>
            <p>短期要用的钱、应急金，永远不要投入股市。先学会区分闲钱，再谈投资。</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.home {
  max-width: var(--container-max, 1200px);
  margin: 0 auto;
  padding: 0 24px 60px;
}

/* ============ Hero ============ */
.hero {
  margin-bottom: 36px;
  padding: 0;
  overflow: hidden;
}
.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 0;
}
.hero-text {
  padding: 40px 44px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--accent-bg);
  color: var(--primary);
  border-radius: 999px;
  padding: 5px 14px;
  font-size: 12px;
  font-weight: 600;
  width: fit-content;
  margin-bottom: 18px;
}
.hero-brand {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-3);
  letter-spacing: 1.5px;
  margin-bottom: 10px;
  text-transform: uppercase;
}
.hero-badge .dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--primary);
}
.hero-title {
  margin: 0 0 14px;
  font-size: 40px;
  font-weight: 800;
  line-height: 1.25;
  color: var(--text);
  letter-spacing: -0.5px;
}
.hero-title .title-em {
  background: var(--btn-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hero-sub {
  font-size: 15px;
  color: var(--text-2);
  margin: 0 0 26px;
  line-height: 1.7;
  max-width: 480px;
}
.hero-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 28px;
  flex-wrap: wrap;
}
.hero-progress {
  max-width: 480px;
}
.progress-meta {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 8px;
  color: var(--text-2);
}
.progress-count {
  color: var(--primary);
  font-weight: 700;
}

/* Hero 玻璃面板 */
.hero-chart {
  margin: 24px;
  padding: 22px 24px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.glass-panel-inner {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}
.chart-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}
.tag-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
}
.tag-sub {
  font-size: 11px;
  color: var(--text-3);
  margin-top: 2px;
}
.chart-price {
  text-align: right;
}
.price {
  font-size: 22px;
  font-weight: 800;
  color: var(--red);
  line-height: 1.1;
}
.price--down { color: var(--green); }
.delta {
  font-size: 12px;
  font-weight: 700;
  color: var(--red);
  margin-top: 2px;
}
.delta--down { color: var(--green); }
.chart-body {
  height: 200px;
  position: relative;
}
.kline-svg {
  width: 100%;
  height: 100%;
  display: block;
}
.kline-svg .grid line {
  stroke: var(--divider);
  stroke-dasharray: 3 4;
}
.chart-foot {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--divider);
}
.foot-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.foot-label {
  font-size: 11px;
  color: var(--text-3);
}
.foot-val {
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
}
.foot-val--green { color: var(--green); }

/* ============ Stats 统计栏 ============ */
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 22px 24px;
  margin-bottom: 44px;
  gap: 12px;
}
.stat-cell {
  text-align: center;
  border-right: 1px solid var(--divider);
}
.stat-cell:last-child { border-right: none; }
.stat-value {
  font-size: 28px;
  font-weight: 800;
  line-height: 1.2;
}
.stat-label {
  font-size: 13px;
  color: var(--text-2);
  margin-top: 4px;
}

/* ============ 区段头 ============ */
.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 20px;
  gap: 16px;
}
.section-title {
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 4px;
  line-height: 1.3;
}
.section-desc {
  color: var(--text-2);
  margin: 0;
  font-size: 14px;
}
.section-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--accent-bg);
  color: var(--primary);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}
.section-tag .dot-sep { opacity: 0.6; }
.section-tag--ghost {
  background: transparent;
  border: 1px solid var(--border-strong);
  color: var(--text-2);
}

/* ============ Module 卡片 ============ */
.modules { margin-bottom: 44px; }
.module-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
.module-card {
  position: relative;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 22px 20px 18px;
  box-shadow: var(--shadow-card);
  transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
}
.module-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-card-hover);
  border-color: var(--accent, var(--primary));
}
.module-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.module-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  height: 36px;
  padding: 0 12px;
  font-size: 18px;
  font-weight: 800;
  color: var(--on-primary, #fff);
  background: linear-gradient(135deg, var(--accent, var(--primary)) 0%, var(--primary-light) 100%);
  border-radius: 10px;
  letter-spacing: 0.5px;
}
.module-count {
  font-size: 12px;
  color: var(--text-2);
  background: var(--bg);
  padding: 3px 10px;
  border-radius: 999px;
  font-weight: 600;
}
.module-card h3 {
  margin: 6px 0 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
}
.module-card p {
  margin: 0;
  font-size: 13px;
  color: var(--text-2);
  flex: 1;
  line-height: 1.6;
}
.module-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  font-size: 12px;
  color: var(--text-3);
  border-top: 1px solid var(--divider);
  padding-top: 10px;
}
.module-arrow {
  color: var(--accent, var(--primary));
  font-weight: 800;
  font-size: 16px;
  transition: transform 0.15s;
}
.module-card:hover .module-arrow { transform: translateX(3px); }

/* ============ 提示卡 ============ */
.note-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.note-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 22px 22px 22px 26px;
  display: flex;
  gap: 14px;
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-card);
}
.note-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14px;
  bottom: 14px;
  width: 4px;
  border-radius: 0 4px 4px 0;
}
.note-card--amber::before { background: var(--yellow); }
.note-card--red::before { background: var(--red); }
.note-card--cyan::before { background: var(--m7); }

.note-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-bg);
}
.note-card--amber .note-icon { color: var(--yellow); background: rgba(255, 184, 0, 0.12); }
.note-card--red .note-icon { color: var(--red); background: rgba(255, 59, 92, 0.12); }
.note-card--cyan .note-icon { color: var(--m7); background: rgba(20, 184, 165, 0.12); }

.note-body { display: flex; flex-direction: column; gap: 4px; }
.note-body h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
}
.note-body p {
  margin: 0;
  font-size: 13px;
  color: var(--text-2);
  line-height: 1.6;
}

/* ============ 响应式 ============ */
@media (max-width: 1024px) {
  .module-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 860px) {
  .home { padding: 0 16px 40px; }
  .hero-grid { grid-template-columns: 1fr; }
  .hero-text { padding: 28px 24px; }
  .hero-chart { margin: 0 20px 20px; }
  .hero-title { font-size: 30px; }
  .stats { grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .stat-cell:nth-child(2) { border-right: none; }
  .module-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .note-cards { grid-template-columns: 1fr; }
  .section-head { flex-direction: column; align-items: flex-start; }
}
@media (max-width: 480px) {
  .module-grid { grid-template-columns: 1fr; }
  .hero-title { font-size: 26px; }
}
</style>