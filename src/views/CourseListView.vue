<script setup>
import { ref } from 'vue'
import { useProgressStore } from '../stores/progress.js'
import { modules, totalLessons } from '../data/courses.js'

const store = useProgressStore()

// 默认展开第一个模块；点击模块头切换展开/折叠
const expandedId = ref(modules[0]?.id ?? null)

function toggle(id) {
  expandedId.value = expandedId.value === id ? null : id
}

// 模块内第一个未完成的课即为"学习中"
function isCurrentLesson(lessonId, mod) {
  for (const l of mod.lessons) {
    if (!store.isLessonCompleted(l.id)) {
      return l.id === lessonId
    }
  }
  return false
}

function stateOf(lessonId, mod) {
  if (store.isLessonCompleted(lessonId)) return 'done'
  if (isCurrentLesson(lessonId, mod)) return 'active'
  return 'todo'
}

function modulePercent(mod) {
  const done = store.totalCompleted(mod.lessons.map((l) => l.id))
  return Math.round((done / mod.lessons.length) * 100)
}

function lessonPrefix(mod, li) {
  return `${parseInt(mod.id.slice(1), 10)}.${li + 1}`
}
</script>

<template>
  <div class="course-list page">
    <!-- 面包屑 -->
    <nav class="breadcrumbs" aria-label="面包屑">
      <RouterLink to="/">首页</RouterLink>
      <span class="separator">/</span>
      <span class="current">课程列表</span>
    </nav>

    <!-- 页头 -->
    <header class="page-head">
      <h1>全部课程</h1>
      <p>7 大模块 · {{ totalLessons }} 节课 · 从零开始系统学习 A 股</p>
    </header>

    <!-- 模块列表 -->
    <section
      v-for="(m, mi) in modules"
      :key="m.id"
      class="module-section"
      :class="{ expanded: expandedId === m.id }"
      :style="{ '--accent': `var(--m${mi + 1})` }"
    >
      <button
        type="button"
        class="module-head"
        :aria-expanded="expandedId === m.id ? 'true' : 'false'"
        @click="toggle(m.id)"
      >
        <span class="module-index" aria-hidden="true">{{ String(mi + 1).padStart(2, '0') }}</span>
        <div class="module-info">
          <div class="module-title-row">
            <h2>{{ m.title }}</h2>
            <span v-if="m.id === 'm6'" class="required-badge">必读</span>
          </div>
          <p>{{ m.subtitle }}</p>
        </div>
        <div class="module-meta">
          <div class="meta-count">
            <span>{{ m.lessons.length }} 节课</span>
            <span v-if="expandedId === m.id" class="meta-percent">· {{ modulePercent(m) }}%</span>
          </div>
          <div class="meta-progress" role="progressbar" :aria-valuenow="modulePercent(m)" aria-valuemin="0" aria-valuemax="100">
            <div
              class="meta-progress-fill"
              :class="{ 'meta-progress-fill--active': expandedId === m.id }"
              :style="{ width: (expandedId === m.id ? modulePercent(m) : 0) + '%' }"
            />
          </div>
        </div>
      </button>

      <ol v-if="expandedId === m.id" class="lesson-list">
        <li
          v-for="(l, li) in m.lessons"
          :key="l.id"
          :class="stateOf(l.id, m)"
        >
          <RouterLink :to="`/lesson/${l.id}`" class="lesson-link">
            <span class="lesson-dot" aria-hidden="true" />
            <span class="lesson-info">
              <span class="lesson-title">{{ lessonPrefix(m, li) }} {{ l.title }}</span>
            </span>
            <span class="lesson-state">
              <span v-if="stateOf(l.id, m) === 'done'" class="state state-done">已完成</span>
              <span v-else-if="stateOf(l.id, m) === 'active'" class="state state-active">学习中</span>
              <span v-else class="state state-todo">未开始</span>
            </span>
          </RouterLink>
        </li>
      </ol>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.course-list {
  max-width: var(--container-max, 1200px);
  margin: 0 auto;
  padding: 0 24px 60px;
}

/* ============ 面包屑 ============ */
.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-3);
  margin-bottom: 14px;
}
.breadcrumbs a {
  color: var(--text-3);
  transition: color 0.15s;
}
.breadcrumbs a:hover { color: var(--primary); }
.breadcrumbs .separator {
  opacity: 0.5;
}
.breadcrumbs .current {
  color: var(--text-2);
}

/* ============ 页头 ============ */
.page-head { margin-bottom: 32px; }
.page-head h1 {
  margin: 0 0 8px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text);
}
.page-head p {
  margin: 0;
  color: var(--text-2);
  font-size: 14px;
}

/* ============ 模块卡片 ============ */
.module-section {
  position: relative;
  background: var(--card);
  border: 1px solid var(--border);
  border-left: 4px solid var(--accent, var(--primary));
  border-radius: var(--radius-lg);
  margin-bottom: 16px;
  overflow: hidden;
  transition: box-shadow 0.2s, border-color 0.2s;
}
.module-section.expanded {
  box-shadow: var(--shadow-card);
}

.module-head {
  display: flex;
  align-items: center;
  gap: 18px;
  width: 100%;
  padding: 18px 22px;
  background: transparent;
  border: none;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
  color: inherit;
  transition: background 0.15s;
}
.module-head:hover { background: var(--accent-bg); }
.module-head:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: -2px;
}

.module-index {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  color: #fff;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.5px;
  background: linear-gradient(135deg, var(--accent) 0%, color-mix(in srgb, var(--accent) 65%, white) 100%);
}
[data-theme="dark"] .module-index {
  background: linear-gradient(135deg, var(--accent) 0%, color-mix(in srgb, var(--accent) 70%, var(--bg)) 100%);
  color: var(--on-primary);
}

.module-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.module-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.module-info h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.4;
}
.required-badge {
  display: inline-flex;
  align-items: center;
  background: var(--red);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  line-height: 1.4;
}
.module-info p {
  margin: 0;
  font-size: 13px;
  color: var(--text-2);
  line-height: 1.55;
}

.module-meta {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  min-width: 140px;
}
.meta-count {
  font-size: 13px;
  color: var(--text-2);
  font-weight: 600;
  white-space: nowrap;
}
.meta-percent {
  color: var(--primary);
  font-weight: 700;
  margin-left: 6px;
}
.meta-progress {
  width: 140px;
  height: 4px;
  background: var(--border);
  border-radius: 999px;
  overflow: hidden;
}
.meta-progress-fill {
  height: 100%;
  width: 0;
  background: var(--accent, var(--primary));
  border-radius: 999px;
  transition: width 0.4s ease;
}
.meta-progress-fill--active {
  width: var(--fill, 0);
}

/* ============ 课程列表 ============ */
.lesson-list {
  list-style: none;
  margin: 0;
  padding: 4px 22px 18px;
  display: grid;
  gap: 2px;
}
.lesson-list li {
  position: relative;
}
.lesson-link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 11px 14px;
  border-radius: 10px;
  border: 1px solid transparent;
  transition: all 0.15s;
  color: inherit;
}
.lesson-link:hover { background: var(--accent-bg); }

.lesson-dot {
  flex-shrink: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid var(--border-strong);
  background: transparent;
  transition: all 0.15s;
}
.lesson-list li.done .lesson-dot {
  background: var(--green);
  border-color: var(--green);
}
.lesson-list li.active .lesson-dot {
  border-color: var(--primary);
  background: var(--primary);
  box-shadow: 0 0 0 3px var(--accent-bg);
}
.lesson-list li:not(.done):not(.active) .lesson-dot {
  border-color: var(--text-3);
}

.lesson-info { flex: 1; min-width: 0; }
.lesson-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}
.lesson-list li.todo .lesson-title { color: var(--text-3); }
.lesson-list li.active .lesson-title { color: var(--primary); }

.lesson-state {
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
}
.state-done { color: var(--green); }
.state-active { color: var(--primary); }
.state-todo { color: var(--text-3); }

.lesson-list li.active .lesson-link {
  background: var(--accent-bg);
  border-color: var(--accent-bg-strong, var(--primary));
}
.lesson-list li.active .lesson-link:hover {
  background: var(--accent-bg-strong, var(--accent-bg));
}

/* ============ 响应式 ============ */
@media (max-width: 860px) {
  .course-list { padding: 0 16px 40px; }
  .module-head {
    flex-wrap: wrap;
    padding: 16px 18px;
    gap: 14px;
  }
  .module-meta {
    width: 100%;
    flex-direction: row;
    align-items: center;
    min-width: 0;
    gap: 12px;
  }
  .meta-progress { flex: 1; }
  .lesson-list { padding: 4px 14px 16px; }
  .lesson-link { padding: 10px 12px; }
}
</style>