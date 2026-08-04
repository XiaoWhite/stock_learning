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
