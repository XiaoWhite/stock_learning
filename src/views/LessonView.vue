<script setup>
import { computed, ref, watch } from 'vue'
import { useProgressStore } from '../stores/progress.js'
import {
  getLessonById,
  getModuleOfLesson,
  getPrevNextLesson,
  modules
} from '../data/courses.js'
import LessonBlocks from '../components/LessonBlocks.vue'
import QuizCard from '../components/QuizCard.vue'

const props = defineProps({
  id: { type: String, required: true }
})

const store = useProgressStore()
const lesson = computed(() => getLessonById(props.id))
const module = computed(() => getModuleOfLesson(props.id))
const moduleIndex = computed(() => modules.findIndex((m) => m.id === module.value?.id) + 1)
const lessonIndex = computed(() => {
  if (!module.value || !lesson.value) return 0
  return module.value.lessons.findIndex((l) => l.id === lesson.value.id) + 1
})
const totalLessons = computed(() => module.value?.lessons.length || 0)
const nav = computed(() => getPrevNextLesson(props.id))
const quizScore = ref(store.getQuizScore(props.id))

// 切换章节时重置本地测验成绩展示
watch(() => props.id, () => {
  quizScore.value = store.getQuizScore(props.id)
})

function onQuizFinish(payload) {
  // payload: { score, total, answers?: number[] }
  // 兼容旧调用（只传 { score, total }）
  const { score, total, answers } = payload || {}
  store.recordQuizScore(props.id, score, total, answers)
  quizScore.value = { score, total, answers: answers || [] }
  // 提交测验即视为学完本节课，标记完成（幂等，重新作答重复提交无副作用）
  store.toggleLessonComplete(props.id, true)
}
</script>

<template>
  <div v-if="lesson" class="lesson-page">
    <!-- 面包屑 -->
    <nav class="breadcrumb">
      <RouterLink to="/">首页</RouterLink>
      <span class="sep">/</span>
      <RouterLink to="/courses">课程</RouterLink>
      <span class="sep">/</span>
      <RouterLink v-if="module" to="/courses">{{ module.title }}</RouterLink>
      <span class="sep">/</span>
      <span class="current">第{{ lessonIndex }}节</span>
    </nav>

    <!-- 章节标题 -->
    <header class="lesson-head">
      <span
        class="lesson-badge"
        :style="{ '--accent': `var(--m${moduleIndex})` }"
      >
        第{{ lessonIndex }}课
      </span>
      <h1 class="lesson-title">{{ lesson.title }}</h1>
      <div class="lesson-meta">
        <span class="meta-item">约 5 分钟</span>
        <span class="meta-sep">·</span>
        <span class="meta-item">进度 {{ lessonIndex }}/{{ totalLessons }}</span>
      </div>
    </header>

    <!-- 课程正文 + 测验 -->
    <article class="lesson-body">
      <!-- 本节学习目标 -->
      <section v-if="lesson.objectives?.length" class="lesson-objectives">
        <h2 class="objectives-title">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
            <circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          </svg>
          学完本节，你将能：
        </h2>
        <ul class="objectives-list">
          <li v-for="(o, i) in lesson.objectives" :key="i">
            <span class="objective-check" aria-hidden="true">✓</span>
            <span>{{ o }}</span>
          </li>
        </ul>
      </section>

      <LessonBlocks :blocks="lesson.blocks" />

      <!-- 本节小结 -->
      <section v-if="lesson.summary?.length" class="lesson-summary">
        <h2>本节小结</h2>
        <ul>
          <li v-for="(s, i) in lesson.summary" :key="i">{{ s }}</li>
        </ul>
      </section>

      <!-- 小测验 -->
      <section class="lesson-quiz">
        <QuizCard :questions="lesson.quiz" @finish="onQuizFinish" />
      </section>
    </article>

    <!-- 上下页 -->
    <nav class="lesson-nav">
      <RouterLink
        v-if="nav.prev"
        :to="`/lesson/${nav.prev.id}`"
        class="nav-btn nav-btn--ghost"
      >
        ← 上一节：{{ nav.prev.title }}
      </RouterLink>
      <span v-else class="nav-btn-spacer"></span>
      <RouterLink
        v-if="nav.next"
        :to="`/lesson/${nav.next.id}`"
        class="nav-btn nav-btn--primary"
      >
        下一节：{{ nav.next.title }} →
      </RouterLink>
      <RouterLink
        v-else
        to="/courses"
        class="nav-btn nav-btn--primary"
      >
        完成全部课程 →
      </RouterLink>
    </nav>
  </div>

  <div v-else class="not-found page">
    <h1>未找到该课程</h1>
    <RouterLink to="/" class="btn btn-primary">返回首页</RouterLink>
  </div>
</template>

<style lang="scss" scoped>
/* ============ 页面容器 ============ */
.lesson-page {
  max-width: var(--container-max, 1200px);
  margin: 0 auto;
  padding: 0 24px 60px;
}

/* ============ 面包屑 ============ */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-3);
  margin-bottom: 14px;
}
.breadcrumb a {
  color: var(--text-3);
  transition: color 0.15s;
}
.breadcrumb a:hover { color: var(--primary); }
.breadcrumb .sep { opacity: 0.5; }
.breadcrumb .current { color: var(--text-2); }

/* ============ 章节标题 ============ */
.lesson-head {
  margin-bottom: 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.lesson-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
  padding: 4px 12px;
  border-radius: 999px;
  background: var(--accent, var(--primary));
  color: var(--on-primary);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.5px;
  white-space: nowrap;
}
.lesson-title {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text);
  letter-spacing: -0.5px;
}
.lesson-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-3);
}
.lesson-meta .meta-sep { opacity: 0.5; }
.lesson-meta .meta-item { white-space: nowrap; }

/* ============ 课程正文 ============ */
.lesson-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ============ 本节学习目标 ============ */
.lesson-objectives {
  position: relative;
  background: var(--objectives-bg);
  border: 1px solid var(--objectives-border);
  border-radius: var(--radius-lg);
  padding: 18px 22px;
  overflow: hidden;
}
.lesson-objectives::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14px;
  bottom: 14px;
  width: 4px;
  border-radius: 0 4px 4px 0;
  background: var(--primary);
}
.objectives-title {
  margin: 0 0 10px;
  font-size: 14px;
  font-weight: 700;
  color: var(--primary);
  display: flex;
  align-items: center;
  gap: 8px;
}
.objectives-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 8px;
}
.objectives-list li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--objective-text);
}
.objective-check {
  color: var(--primary);
  font-weight: 800;
  flex-shrink: 0;
}

/* ============ 本节小结 ============ */
.lesson-summary {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 22px 24px;
  box-shadow: var(--shadow-card);
}
.lesson-summary h2 {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
  display: flex;
  align-items: center;
  gap: 8px;
}
.lesson-summary h2::before {
  content: '';
  width: 4px;
  height: 18px;
  border-radius: 2px;
  background: var(--primary);
}
.lesson-summary ul {
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.lesson-summary li {
  font-size: 14px;
  color: var(--text-2);
  line-height: 1.7;
}

/* ============ 上下页 ============ */
.lesson-nav {
  margin-top: 32px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.nav-btn {
  flex: 1;
  min-width: 140px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 20px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  transition: all 0.15s;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nav-btn--ghost {
  background: var(--card);
  border: 1px solid var(--border-strong);
  color: var(--text-2);
}
.nav-btn--ghost:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--accent-bg);
}
.nav-btn--primary {
  background: var(--btn-gradient);
  color: var(--on-primary);
  box-shadow: var(--shadow-glow);
  border: none;
}
.nav-btn--primary:hover {
  transform: translateY(-1px);
  filter: brightness(1.05);
}
.nav-btn-spacer { flex: 1; }

/* ============ 未找到 ============ */
.not-found {
  text-align: center;
  padding-top: 60px;
}

/* ============ 响应式 ============ */
@media (max-width: 860px) {
  .lesson-page { padding: 0 16px 40px; }
  .lesson-title { font-size: 26px; }
  .lesson-nav { flex-direction: column; }
  .nav-btn { width: 100%; }
  .nav-btn-spacer { display: none; }
}
</style>
