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
          <span class="side-dot" :style="{ background: store.isLessonCompleted(l.id) ? '#10b981' : 'transparent' }"></span>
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
