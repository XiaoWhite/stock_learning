import { defineStore } from 'pinia'

const STORAGE_KEY = 'stock-beginner-progress-v1'

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    // ignore corrupted storage
  }
  return {
    completedLessons: [],
    quizScores: {},
    disclaimerAccepted: false
  }
}

export const useProgressStore = defineStore('progress', {
  state: () => loadState(),
  actions: {
    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          completedLessons: this.completedLessons,
          quizScores: this.quizScores,
          disclaimerAccepted: this.disclaimerAccepted
        }))
      } catch (e) {
        // ignore quota errors
      }
    },
    acceptDisclaimer() {
      this.disclaimerAccepted = true
      this.persist()
    },
    isLessonCompleted(id) {
      return this.completedLessons.includes(id)
    },
    toggleLessonComplete(id, done) {
      const set = new Set(this.completedLessons)
      if (done) set.add(id)
      else set.delete(id)
      this.completedLessons = [...set]
      this.persist()
    },
    /**
     * 记录一次测验成绩。
     * @param {string} lessonId
     * @param {number} score    答对题数
     * @param {number} total    总题数
     * @param {number[]} [answers] 可选：每道题用户所选选项的下标数组，与 lesson.quiz 一一对应。
     *   用于「测验回顾」页逐题展示「你的答案 / 正确答案」。旧数据未传时该字段为空数组，
     *   回顾页会优雅降级（不展示逐题细节）。
     */
    recordQuizScore(lessonId, score, total, answers) {
      const arr = Array.isArray(answers) ? [...answers] : []
      this.quizScores[lessonId] = { score, total, at: Date.now(), answers: arr }
      this.persist()
    },
    getQuizScore(lessonId) {
      return this.quizScores[lessonId] || null
    },
    /**
     * 清空所有测验成绩（含每题答案）。供「测验回顾」页「再测一次」按钮调用。
     * 不影响已完成课程（completedLessons）与免责声明状态。
     */
    clearQuizScores() {
      this.quizScores = {}
      this.persist()
    },
    totalCompleted(lessonIds) {
      return lessonIds.filter((id) => this.completedLessons.includes(id)).length
    }
  }
})
