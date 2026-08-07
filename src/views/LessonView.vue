<script setup>
import { computed, ref, watch } from 'vue'
import { useProgressStore } from '../stores/progress.js'
import {
  getLessonById,
  getModuleOfLesson,
  getPrevNextLesson,
  modules,
  moduleColors
} from '../data/courses.js'
import LessonBlocks from '../components/LessonBlocks.vue'
import QuizCard from '../components/QuizCard.vue'

const props = defineProps({
  id: { type: String, required: true }
})

const store = useProgressStore()
const lesson = computed(() => getLessonById(props.id))
const module = computed(() => getModuleOfLesson(props.id))
const nav = computed(() => getPrevNextLesson(props.id))
const quizScore = ref(store.getQuizScore(props.id))

// 切换章节时重置本地测验成绩展示
watch(() => props.id, () => {
  quizScore.value = store.getQuizScore(props.id)
})

function onQuizFinish({ score, total }) {
  store.recordQuizScore(props.id, score, total)
  quizScore.value = { score, total }
}
</script>

<template>
  <div v-if="lesson" class="lesson-page">
    <aside class="lesson-sidebar">
      <div v-for="(m, mi) in modules" :key="m.id" class="side-module">
        <div class="side-module-title" :style="{ borderColor: moduleColors[m.id] }">
          {{ mi + 1 }}. {{ m.title }}
        </div>
        <RouterLink
          v-for="l in m.lessons"
          :key="l.id"
          :to="`/lesson/${l.id}`"
          class="side-lesson"
          :class="{ active: l.id === lesson.id, done: store.isLessonCompleted(l.id) }"
        >
          <span class="side-dot" :style="{ background: store.isLessonCompleted(l.id) ? 'var(--green)' : 'transparent' }"></span>
          {{ l.title }}
        </RouterLink>
      </div>
    </aside>

    <main class="lesson-main">
      <nav class="breadcrumb">
        <RouterLink to="/">首页</RouterLink> /
        <RouterLink to="/courses">课程</RouterLink> /
        <span>{{ module?.title }}</span>
      </nav>

      <article class="lesson-card">
        <header class="lesson-header">
          <span class="lesson-module-tag" :style="{ background: moduleColors[module?.id] }">
            {{ module?.title }}
          </span>
          <h1>{{ lesson.title }}</h1>
          <div v-if="lesson.objectives?.length" class="objectives">
            <div class="objectives-title">学完这节课，你将能够</div>
            <ul>
              <li v-for="(o, i) in lesson.objectives" :key="i">{{ o }}</li>
            </ul>
          </div>
        </header>

        <LessonBlocks :blocks="lesson.blocks" />

        <section class="lesson-quiz">
          <QuizCard :questions="lesson.quiz" @finish="onQuizFinish" />
          <div v-if="quizScore" class="quiz-record">
            最近成绩：{{ quizScore.score }}/{{ quizScore.total }}
          </div>
        </section>

        <section v-if="lesson.summary?.length" class="lesson-summary">
          <h2>📌 本节小结</h2>
          <ul>
            <li v-for="(s, i) in lesson.summary" :key="i">{{ s }}</li>
          </ul>
        </section>

        <footer class="lesson-footer">
          <button
            type="button"
            class="btn"
            :class="store.isLessonCompleted(lesson.id) ? 'btn-ghost' : 'btn-primary'"
            @click="store.toggleLessonComplete(lesson.id, !store.isLessonCompleted(lesson.id))"
          >
            {{ store.isLessonCompleted(lesson.id) ? '✓ 标记为未完成' : '完成本节' }}
          </button>
          <div class="lesson-nav">
            <RouterLink v-if="nav.prev" :to="`/lesson/${nav.prev.id}`" class="btn btn-ghost">← 上一节：{{ nav.prev.title }}</RouterLink>
            <RouterLink v-if="nav.next" :to="`/lesson/${nav.next.id}`" class="btn btn-primary">下一节：{{ nav.next.title }} →</RouterLink>
            <RouterLink v-else to="/courses" class="btn btn-primary">完成全部课程 →</RouterLink>
          </div>
        </footer>
      </article>
    </main>
  </div>

  <div v-else class="not-found page">
    <h1>未找到该课程</h1>
    <RouterLink to="/" class="btn btn-primary">返回首页</RouterLink>
  </div>
</template>

<style lang="scss" scoped>
.lesson-page { max-width: 1200px; margin: 0 auto; padding: 0 20px; display: grid; grid-template-columns: 260px 1fr; gap: 24px; align-items: start; }
.lesson-sidebar {
  position: sticky;
  top: calc(var(--header-h) + var(--main-pad-top));
  max-height: calc(100vh - var(--header-h) - var(--main-pad-top) - 20px);
  overflow-y: auto;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px;
}
.side-module { margin-bottom: 14px; }
.side-module-title { font-weight: 700; font-size: 14px; padding-bottom: 8px; margin-bottom: 6px; border-left: 4px solid; padding-left: 10px; }
.side-lesson {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--text-2);
}
.side-lesson:hover { background: var(--bg); color: var(--text); }
.side-lesson.active { background: var(--accent-bg); color: var(--primary); font-weight: 600; }
.side-dot { width: 8px; height: 8px; border-radius: 50%; border: 1.5px solid var(--side-dot-border); flex-shrink: 0; }

.lesson-main { min-width: 0; }
.breadcrumb { font-size: 13px; color: var(--text-2); margin-bottom: 12px; }
.breadcrumb a:hover { color: var(--primary); }

.lesson-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 36px 40px;
}
.lesson-header { margin-bottom: 24px; }
.lesson-module-tag { color: var(--on-primary); border-radius: 999px; padding: 3px 12px; font-size: 12px; font-weight: 600; }
.lesson-header h1 { margin: 12px 0 16px; font-size: 28px; }
.objectives {
  background: var(--objectives-bg);
  border: 1px solid var(--objectives-border);
  border-radius: 12px;
  padding: 14px 18px;
}
.objectives-title { font-size: 13px; font-weight: 700; color: var(--primary); margin-bottom: 6px; }
.objectives ul { margin: 0; padding-left: 20px; }
.objectives li { font-size: 14px; color: var(--objective-text); margin: 2px 0; }

.quiz-record { margin-top: 12px; font-size: 14px; color: var(--text-2); }

.lesson-summary {
  margin-top: 32px;
  background: var(--success-bg);
  border: 1px solid var(--success-border);
  border-radius: 12px;
  padding: 18px 20px;
}
.lesson-summary h2 { margin: 0 0 10px; font-size: 18px; color: var(--success-text); }
.lesson-summary ul { margin: 0; padding-left: 20px; }
.lesson-summary li { margin: 4px 0; }

.lesson-footer { margin-top: 32px; display: flex; flex-direction: column; gap: 16px; }
.lesson-nav { display: flex; gap: 10px; flex-wrap: wrap; justify-content: space-between; }

.not-found { text-align: center; padding-top: 60px; }

@media (max-width: 860px) {
  .lesson-page { grid-template-columns: 1fr; }
  .lesson-sidebar { position: static; max-height: none; }
  .lesson-card { padding: 24px 20px; }
}
</style>
