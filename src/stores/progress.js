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
    recordQuizScore(lessonId, score, total) {
      this.quizScores[lessonId] = { score, total, at: Date.now() }
      this.persist()
    },
    getQuizScore(lessonId) {
      return this.quizScores[lessonId] || null
    },
    totalCompleted(lessonIds) {
      return lessonIds.filter((id) => this.completedLessons.includes(id)).length
    }
  }
})
