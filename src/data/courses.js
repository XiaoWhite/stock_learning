import { module1 } from './modules/module1.js'
import { module2 } from './modules/module2.js'
import { module3 } from './modules/module3.js'
import { module4 } from './modules/module4.js'
import { module5 } from './modules/module5.js'
import { module6 } from './modules/module6.js'
import { module7 } from './modules/module7.js'

export const modules = [module1, module2, module3, module4, module5, module6, module7]

// 拍平所有章节，方便按 id 查找
export const allLessons = modules.flatMap((m) => m.lessons)

const lessonMap = new Map(allLessons.map((l) => [l.id, l]))

export function getLessonById(id) {
  return lessonMap.get(id) || null
}

export function getModuleOfLesson(lessonId) {
  return modules.find((m) => m.lessons.some((l) => l.id === lessonId)) || null
}

export function getPrevNextLesson(lessonId) {
  const idx = allLessons.findIndex((l) => l.id === lessonId)
  return {
    prev: idx > 0 ? allLessons[idx - 1] : null,
    next: idx < allLessons.length - 1 ? allLessons[idx + 1] : null
  }
}

export const totalLessons = allLessons.length

export const moduleColors = {
  m1: '#3b82f6',
  m2: '#06b6d4',
  m3: '#10b981',
  m4: '#f59e0b',
  m5: '#8b5cf6',
  m6: '#ef4444',
  m7: '#64748b'
}
