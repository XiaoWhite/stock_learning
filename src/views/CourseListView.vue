<script setup>
import { useProgressStore } from '../stores/progress.js'
import { modules, moduleColors } from '../data/courses.js'

const store = useProgressStore()
</script>

<template>
  <div class="course-list page">
    <header class="page-head">
      <h1>全部课程</h1>
      <p>7 大模块，从「股票是什么」学到「实操前准备」</p>
    </header>

    <section v-for="(m, mi) in modules" :key="m.id" class="module-section">
      <div class="module-head">
        <span class="module-badge" :style="{ background: moduleColors[m.id] }">模块 {{ mi + 1 }}</span>
        <h2>{{ m.title }}</h2>
        <span class="module-done-meta">
          {{ store.totalCompleted(m.lessons.map((l) => l.id)) }}/{{ m.lessons.length }}
        </span>
      </div>
      <p class="module-subtitle">{{ m.subtitle }}</p>
      <ol class="lesson-list">
        <li v-for="(l, li) in m.lessons" :key="l.id" :class="{ done: store.isLessonCompleted(l.id) }">
          <RouterLink :to="`/lesson/${l.id}`" class="lesson-link">
            <span class="lesson-no">{{ String(li + 1).padStart(2, '0') }}</span>
            <span class="lesson-info">
              <span class="lesson-title">{{ l.title }}</span>
              <span class="lesson-obj">{{ l.objectives[0] }}</span>
            </span>
            <span class="lesson-state">
              <span v-if="store.isLessonCompleted(l.id)" class="done-mark">✓ 已学完</span>
              <span v-else-if="store.getQuizScore(l.id)" class="quiz-mark">📝 已测验</span>
              <span v-else class="todo-mark">未开始</span>
            </span>
          </RouterLink>
        </li>
      </ol>
    </section>
  </div>
</template>
