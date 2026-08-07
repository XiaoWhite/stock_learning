<script setup>
import { computed } from 'vue'
import { useProgressStore } from '../stores/progress.js'
import { modules, totalLessons, moduleColors } from '../data/courses.js'
import ProgressBar from '../components/ProgressBar.vue'

const store = useProgressStore()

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

function allLessonIds() {
  return modules.flatMap((m) => m.lessons.map((l) => l.id))
}
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero-badge">零基础 · A股入门</div>
      <h1>股票小白学堂</h1>
      <p class="hero-sub">
        用大白话把股票讲明白：7 大模块、{{ totalLessons }} 节课，每课图文讲解 + 小测验，<br />
        先懂风险，再谈收益。
      </p>
      <div class="hero-actions">
        <RouterLink :to="`/lesson/${continueLesson.id}`" class="btn btn-primary btn-lg">继续学习</RouterLink>
        <RouterLink to="/courses" class="btn btn-ghost btn-lg">浏览全部课程</RouterLink>
      </div>
      <div class="hero-progress">
        <div class="progress-meta">
          <span>总进度</span>
          <span>{{ done }}/{{ totalLessons }} 节 · {{ percent }}%</span>
        </div>
        <ProgressBar :percent="percent" />
      </div>
    </section>

    <section class="modules">
      <h2 class="section-title">学习路径</h2>
      <p class="section-desc">建议按顺序学习，每节课约 5~8 分钟</p>
      <div class="module-grid">
        <RouterLink
          v-for="(m, mi) in modules"
          :key="m.id"
          :to="`/lesson/${m.lessons[0].id}`"
          class="module-card"
          :style="{ '--accent': moduleColors[m.id] }"
        >
          <div class="module-top">
            <span class="module-index">0{{ mi + 1 }}</span>
            <span class="module-count">{{ m.lessons.length }} 节</span>
          </div>
          <h3>{{ m.title }}</h3>
          <p>{{ m.subtitle }}</p>
          <div class="module-foot">
            <span class="module-done">{{ store.totalCompleted(m.lessons.map((l) => l.id)) }}/{{ m.lessons.length }} 已完成</span>
            <span class="module-arrow">→</span>
          </div>
        </RouterLink>
      </div>
    </section>

    <section class="disclaimer-notes">
      <h2 class="section-title">学习之前，请先知道</h2>
      <div class="note-cards">
        <div class="note-card"><span>⚠️</span><p><strong>股票会亏钱。</strong>它不是保本理财，可能亏损甚至大幅亏损。</p></div>
        <div class="note-card"><span>🚫</span><p><strong>本站不荐股、不荐基金。</strong>内容仅供学习，不构成任何投资建议。</p></div>
        <div class="note-card"><span>🧊</span><p><strong>只用闲钱。</strong>短期要用的钱、应急金，永远不要投入股市。</p></div>
      </div>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.home { max-width: 1080px; margin: 0 auto; padding: 0 20px; }

.hero {
  background: linear-gradient(135deg, var(--hero-grad-start) 0%, var(--hero-grad-mid) 55%, var(--hero-grad-end) 100%);
  color: var(--on-primary);
  border-radius: 20px;
  padding: 48px 40px;
  margin-bottom: 36px;
  position: relative;
  overflow: hidden;
}
.hero-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  padding: 4px 14px;
  font-size: 13px;
  margin-bottom: 16px;
}
.hero h1 { margin: 0 0 10px; font-size: 36px; letter-spacing: 1px; }
.hero-sub { font-size: 16px; opacity: 0.92; margin: 0 0 26px; }
.hero-actions { display: flex; gap: 12px; margin-bottom: 28px; flex-wrap: wrap; }
.hero-actions .btn-ghost { background: rgba(255, 255, 255, 0.15); border-color: rgba(255, 255, 255, 0.4); color: #fff; }
.hero-actions .btn-ghost:hover { background: rgba(255, 255, 255, 0.28); }
.hero-progress { max-width: 520px; }
.progress-meta { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; opacity: 0.95; }

.section-title { font-size: 22px; margin: 0 0 4px; }
.section-desc { color: var(--text-2); margin: 0 0 20px; }

.module-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; margin-bottom: 44px; }
.module-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow);
  transition: transform 0.15s, box-shadow 0.15s;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.module-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-card-hover); }
.module-top { display: flex; justify-content: space-between; align-items: center; }
.module-index { font-size: 26px; font-weight: 800; color: var(--accent, var(--primary)); }
.module-count { font-size: 12px; color: var(--text-2); background: var(--bg); padding: 2px 10px; border-radius: 999px; }
.module-card h3 { margin: 4px 0 0; font-size: 18px; }
.module-card p { margin: 0; font-size: 13px; color: var(--text-2); flex: 1; }
.module-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 13px; color: var(--text-2); }
.module-arrow { color: var(--accent, var(--primary)); font-weight: 700; }

.disclaimer-notes { margin-top: 8px; }
.note-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.note-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px;
  display: flex;
  gap: 12px;
  font-size: 14px;
}
.note-card span { font-size: 22px; }
.note-card p { margin: 0; color: var(--text-2); }

@media (max-width: 860px) {
  .hero { padding: 32px 24px; }
  .hero h1 { font-size: 28px; }
}
</style>
