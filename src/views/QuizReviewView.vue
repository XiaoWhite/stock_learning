<script setup>
import { computed } from 'vue'
import { useProgressStore } from '../stores/progress.js'
import { allLessons, getLessonById } from '../data/courses.js'

const store = useProgressStore()

const records = computed(() =>
  allLessons
    .map((l) => ({ lesson: l, score: store.getQuizScore(l.id) }))
    .filter((r) => r.score)
    .sort((a, b) => b.score.at - a.score.at)
)

const totalQuiz = computed(() => records.value.length)
const totalCorrect = computed(() => records.value.reduce((s, r) => s + r.score.score, 0))
const totalQ = computed(() => records.value.reduce((s, r) => s + r.score.total, 0))
</script>

<template>
  <div class="quiz-review page">
    <header class="page-head">
      <h1>测验回顾</h1>
      <p>查看你做过的每节课测验成绩</p>
    </header>

    <div v-if="records.length" class="review-summary">
      共完成 {{ totalQuiz }} 次测验，累计答对 {{ totalCorrect }}/{{ totalQ }} 题
    </div>

    <div v-if="records.length" class="review-list">
      <RouterLink
        v-for="r in records"
        :key="r.lesson.id"
        :to="`/lesson/${r.lesson.id}`"
        class="review-item"
      >
        <div class="review-info">
          <span class="review-lesson">{{ r.lesson.title }}</span>
          <span class="review-date">{{ new Date(r.score.at).toLocaleString('zh-CN') }}</span>
        </div>
        <span class="review-score" :class="r.score.score === r.score.total ? 'full' : ''">
          {{ r.score.score }}/{{ r.score.total }}
        </span>
      </RouterLink>
    </div>

    <div v-else class="empty">
      <p>还没有测验记录，去完成一节课程的小测验吧！</p>
      <RouterLink to="/courses" class="btn btn-primary">去学习</RouterLink>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.review-summary { margin-bottom: 16px; color: var(--text-2); }
.review-list { display: grid; gap: 8px; }
.review-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px 18px;
  transition: all 0.15s;
}
.review-item:hover { border-color: var(--primary); }
.review-info { display: flex; flex-direction: column; }
.review-lesson { font-weight: 600; }
.review-date { font-size: 12px; color: var(--text-2); }
.review-score { font-weight: 800; color: var(--primary); }
.review-score.full { color: var(--green); }
</style>
