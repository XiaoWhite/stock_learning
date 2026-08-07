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

<style lang="scss" scoped>
.module-section { margin-bottom: 36px; }
.module-head { display: flex; align-items: center; gap: 12px; }
.module-badge { color: var(--on-primary); border-radius: 999px; padding: 3px 12px; font-size: 13px; font-weight: 600; }
.module-head h2 { margin: 0; font-size: 20px; }
.module-done-meta { margin-left: auto; color: var(--text-2); font-size: 13px; }
.module-subtitle { color: var(--text-2); margin: 4px 0 14px; font-size: 14px; }

.lesson-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.lesson-link {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px 18px;
  transition: all 0.15s;
}
.lesson-link:hover { border-color: var(--primary); box-shadow: var(--shadow); }
.lesson-no { font-weight: 800; color: var(--primary); font-size: 15px; width: 32px; }
.lesson-info { flex: 1; display: flex; flex-direction: column; }
.lesson-title { font-weight: 600; }
.lesson-obj { font-size: 13px; color: var(--text-2); }
.lesson-state { font-size: 13px; }
.done-mark { color: var(--green); font-weight: 600; }
.quiz-mark { color: var(--primary); }
.todo-mark { color: var(--text-3); }
.lesson-list li.done .lesson-link { background: var(--done-bg); }
</style>
