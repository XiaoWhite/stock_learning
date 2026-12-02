import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CourseListView from '../views/CourseListView.vue'
import LessonView from '../views/LessonView.vue'
import GlossaryView from '../views/GlossaryView.vue'
import QuizReviewView from '../views/QuizReviewView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/courses', name: 'courses', component: CourseListView },
    { path: '/lesson/:id', name: 'lesson', component: LessonView, props: true },
    { path: '/glossary', name: 'glossary', component: GlossaryView },
    { path: '/quiz-review', name: 'quiz-review', component: QuizReviewView },
    {
      path: '/lottery',
      name: 'lottery',
      component: () => import('../views/LotteryView.vue'),
      meta: { standalone: true }
    },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
