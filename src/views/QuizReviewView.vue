<script setup>
import { computed } from 'vue'
import { useProgressStore } from '../stores/progress.js'
import { allLessons } from '../data/courses.js'
import RichText from '../components/RichText.vue'

const store = useProgressStore()

// 拍平所有「有答案记录」的题目为回顾项。
// 仅当 store 中该课的 answers 数组非空才纳入逐题回顾（兼容旧数据：旧记录只有 score/total，没有逐题答案）。
const reviewItems = computed(() => {
  const items = []
  for (const lesson of allLessons) {
    const record = store.getQuizScore(lesson.id)
    if (!record || !Array.isArray(record.answers) || record.answers.length === 0) continue
    lesson.quiz.forEach((q, qi) => {
      const chosen = record.answers[qi]
      if (chosen === undefined || chosen === null) return
      items.push({
        key: `${lesson.id}-${qi}`,
        lesson,
        question: q,
        questionIndex: qi,
        chosen,
        correct: chosen === q.answer
      })
    })
  }
  return items
})

const totalCount = computed(() => reviewItems.value.length)
const correctCount = computed(() => reviewItems.value.filter((r) => r.correct).length)
const wrongCount = computed(() => totalCount.value - correctCount.value)
const percent = computed(() =>
  totalCount.value > 0 ? Math.round((correctCount.value / totalCount.value) * 100) : 0
)

// 分数环 SVG 参数：半径 56，描边 6，画 100% 周长 = 2πr ≈ 351.86
const ringRadius = 56
const ringCircumference = 2 * Math.PI * ringRadius
const ringDashOffset = computed(() =>
  ringCircumference * (1 - percent.value / 100)
)

// 把选项下标转成 A/B/C/D 字母，便于回顾项展示
function optLetter(idx) {
  return String.fromCharCode(65 + idx)
}

// 「再测一次」= 清空所有测验成绩。completedLessons 不动，让用户重做小测验。
function retake() {
  store.clearQuizScores()
}
</script>

<template>
  <div class="quiz-review page">
    <!-- ============ 面包屑 ============ -->
    <nav class="breadcrumb">
      <RouterLink to="/">首页</RouterLink>
      <span class="sep">/</span>
      <span class="current">测验回顾</span>
    </nav>

    <!-- ============ 页头 ============ -->
    <header class="page-head">
      <h1>测验回顾</h1>
      <p v-if="totalCount > 0">
        本次共 {{ totalCount }} 题 · 答对 {{ correctCount }} 题 · 正确率 {{ percent }}%
      </p>
      <p v-else>查看你做过的所有小测验正误与解析</p>
    </header>

    <!-- ============ 有记录：分数总览 ============ -->
    <section v-if="totalCount > 0" class="score-card glass-panel">
      <!-- 左：分数环 -->
      <div class="score-ring">
        <svg viewBox="0 0 140 140" class="ring-svg" aria-hidden="true">
          <defs>
            <linearGradient id="quizRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="var(--primary)" />
              <stop offset="100%" stop-color="var(--primary-light)" />
            </linearGradient>
          </defs>
          <!-- 轨道 -->
          <circle
            class="ring-track"
            cx="70" cy="70" :r="ringRadius"
            fill="none"
            stroke-width="6"
          />
          <!-- 进度 -->
          <circle
            class="ring-progress"
            cx="70" cy="70" :r="ringRadius"
            fill="none"
            stroke="url(#quizRingGrad)"
            stroke-width="6"
            stroke-linecap="round"
            :stroke-dasharray="ringCircumference"
            :stroke-dashoffset="ringDashOffset"
            transform="rotate(-90 70 70)"
          />
        </svg>
        <div class="ring-text">
          <div class="ring-value">{{ percent }}</div>
          <div class="ring-label">分</div>
        </div>
      </div>

      <!-- 右：统计 + 再测一次 -->
      <div class="score-meta">
        <div class="stat-row">
          <div class="stat">
            <div class="stat-value stat-value--green">{{ correctCount }}</div>
            <div class="stat-label">答对</div>
          </div>
          <div class="stat">
            <div class="stat-value stat-value--red">{{ wrongCount }}</div>
            <div class="stat-label">答错</div>
          </div>
          <div class="stat">
            <div class="stat-value stat-value--primary">{{ totalCount }}</div>
            <div class="stat-label">总题数</div>
          </div>
        </div>
        <button type="button" class="btn-gradient retake-btn" @click="retake">
          再测一次
        </button>
      </div>
    </section>

    <!-- ============ 有记录：逐题回顾 ============ -->
    <section v-if="totalCount > 0" class="review-list">
      <article
        v-for="item in reviewItems"
        :key="item.key"
        class="review-item glass-panel"
        :class="item.correct ? 'is-correct' : 'is-wrong'"
      >
        <header class="review-head">
          <div class="review-q">
            <span class="q-no">{{ item.questionIndex + 1 }}.</span>
            <RichText class="q-text" :text="item.question.q" />
          </div>
          <span class="status-badge" :class="item.correct ? 'badge-ok' : 'badge-no'">
            {{ item.correct ? '正确' : '错误' }}
          </span>
        </header>

        <div class="review-body">
          <div class="answer-line">
            <span class="answer-tag answer-tag--user">你的答案</span>
            <span
              class="answer-text"
              :class="{ 'answer-text--wrong': !item.correct }"
            >
              <span class="opt-letter">{{ optLetter(item.chosen) }}.</span>
              <RichText :text="item.question.options[item.chosen]" />
            </span>
          </div>
          <div v-if="!item.correct" class="answer-line">
            <span class="answer-tag answer-tag--correct">正确答案</span>
            <span class="answer-text answer-text--correct">
              <span class="opt-letter">{{ optLetter(item.question.answer) }}.</span>
              <RichText :text="item.question.options[item.question.answer]" />
            </span>
          </div>
          <div class="explain">
            <span class="explain-icon">💡</span>
            <RichText :text="item.question.explain" />
          </div>
        </div>
      </article>
    </section>

    <!-- ============ 空状态 ============ -->
    <div v-else class="empty glass-panel">
      <p>还没有测验记录，去完成一节课程的小测验吧！</p>
      <RouterLink to="/courses" class="btn btn-primary">去学习</RouterLink>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* ============ 页面容器 ============ */
.quiz-review {
  max-width: var(--container-max, 1200px);
  margin: 0 auto;
  padding: 0 24px 60px;
}

/* ============ 面包屑 ============ */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-3);
  margin-bottom: 14px;
}
.breadcrumb a { color: var(--text-3); transition: color 0.15s; }
.breadcrumb a:hover { color: var(--primary); }
.breadcrumb .sep { opacity: 0.5; }
.breadcrumb .current { color: var(--text-2); }

/* ============ 页头 ============ */
.page-head {
  margin-bottom: 28px;
}
.page-head h1 {
  margin: 0 0 6px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text);
  letter-spacing: -0.5px;
}
.page-head p {
  margin: 0;
  color: var(--text-2);
  font-size: 14px;
}

/* ============ 分数总览卡片 ============ */
.score-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding: 28px 36px;
  margin-bottom: 24px;
}

/* 分数环 */
.score-ring {
  position: relative;
  width: 140px;
  height: 140px;
  flex-shrink: 0;
}
.ring-svg { width: 100%; height: 100%; display: block; }
.ring-track { stroke: var(--border-strong); }
.ring-progress { transition: stroke-dashoffset 0.6s ease; }
.ring-text {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
.ring-value {
  font-size: 36px;
  font-weight: 800;
  line-height: 1;
  color: var(--primary);
  letter-spacing: -0.5px;
}
.ring-label {
  font-size: 12px;
  color: var(--text-3);
  margin-top: 4px;
}

/* 右侧统计 + 再测一次 */
.score-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 18px;
}
.stat-row {
  display: flex;
  gap: 36px;
}
.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 56px;
}
.stat-value {
  font-size: 28px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.5px;
}
.stat-value--green { color: var(--green); }
.stat-value--red { color: var(--red); }
.stat-value--primary { color: var(--text); }
.stat-label {
  font-size: 12px;
  color: var(--text-3);
  margin-top: 4px;
}
.retake-btn {
  /* 复用 _base.scss 里的 .btn-gradient；这里只覆盖宽度 */
  min-width: 132px;
}

/* ============ 回顾项列表 ============ */
.review-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.review-item {
  padding: 18px 22px;
  border-left: 3px solid var(--border);
}
.review-item.is-correct { border-left-color: var(--green); }
.review-item.is-wrong { border-left-color: var(--red); }

.review-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 12px;
}
.review-q {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
  line-height: 1.6;
  flex: 1;
}
.q-no {
  color: var(--primary);
  font-weight: 700;
  flex-shrink: 0;
}
.q-text { flex: 1; }

.status-badge {
  flex-shrink: 0;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.4;
}
.badge-ok {
  background: rgba(34, 197, 94, 0.12);
  color: var(--green);
}
.badge-no {
  background: rgba(255, 59, 92, 0.12);
  color: var(--red);
}

.review-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-left: 24px;
}
.answer-line {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 14px;
  line-height: 1.7;
  flex-wrap: wrap;
}
.answer-tag {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 999px;
  flex-shrink: 0;
}
.answer-tag--user {
  background: var(--bg);
  color: var(--text-3);
}
.answer-tag--correct {
  background: rgba(34, 197, 94, 0.12);
  color: var(--green);
}
.answer-text {
  color: var(--text-2);
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
}
.answer-text--wrong {
  color: var(--red);
  text-decoration: line-through;
  text-decoration-color: rgba(255, 59, 92, 0.5);
}
.answer-text--correct { color: var(--green); }
.opt-letter {
  font-weight: 700;
  color: inherit;
}

.explain {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 14px;
  background: var(--bg);
  border-radius: 10px;
  font-size: 13px;
  color: var(--text-2);
  line-height: 1.7;
}
.explain-icon { flex-shrink: 0; }

/* ============ 空状态 ============ */
.empty {
  text-align: center;
  padding: 56px 24px;
}
.empty p {
  margin: 0 0 18px;
  color: var(--text-2);
  font-size: 15px;
}
.empty .btn { min-width: 140px; }

/* ============ 响应式 ============ */
@media (max-width: 860px) {
  .quiz-review { padding: 0 16px 40px; }
  .page-head h1 { font-size: 26px; }
  .score-card {
    flex-direction: column;
    align-items: stretch;
    padding: 24px 20px;
    gap: 24px;
  }
  .score-ring { margin: 0 auto; }
  .score-meta { align-items: stretch; }
  .stat-row { justify-content: space-around; gap: 0; }
  .retake-btn { width: 100%; min-width: 0; }
  .review-body { padding-left: 0; }
}
</style>