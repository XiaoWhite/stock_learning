<script setup>
import { ref, computed, watch } from 'vue'
import RichText from './RichText.vue'

const props = defineProps({
  questions: { type: Array, required: true },
  compact: { type: Boolean, default: false }
})

const emit = defineEmits(['finish'])

const answers = ref({})
const submitted = ref(false)

// 题目变化（切换课程）时重置作答状态，避免上一节的答案残留
watch(() => props.questions, reset)

const results = computed(() => {
  if (!submitted.value) return []
  return props.questions.map((q, i) => ({
    q,
    i,
    correct: answers.value[i] === q.answer
  }))
})

const score = computed(() => results.value.filter((r) => r.correct).length)
const allAnswered = computed(() => props.questions.every((_, i) => answers.value[i] !== undefined))

function select(i, optIdx) {
  if (submitted.value) return
  answers.value = { ...answers.value, [i]: optIdx }
}

function submit() {
  if (!allAnswered.value || submitted.value) return
  submitted.value = true
  // answers 是 { qIndex: optIndex } 的稀疏对象，序列化成与 questions 同序的数组，
  // 供 LessonView 写入 progress store 的 quizScores[lessonId].answers。
  const ordered = props.questions.map((_, i) => answers.value[i])
  emit('finish', { score: score.value, total: props.questions.length, answers: ordered })
}

function reset() {
  answers.value = {}
  submitted.value = false
}
</script>

<template>
  <div class="quiz-card">
    <div class="quiz-head">
      <h3>📝 小测验</h3>
      <span v-if="submitted" class="quiz-score">得分 {{ score }}/{{ questions.length }}</span>
    </div>

    <div v-for="(q, i) in questions" :key="i" class="quiz-item" :class="{ submitted }">
      <p class="quiz-question">
        <span class="q-no">{{ i + 1 }}</span>
        <RichText :text="q.q" />
      </p>
      <div class="quiz-options">
        <button
          v-for="(opt, oi) in q.options"
          :key="oi"
          type="button"
          class="quiz-option"
          :class="{
            selected: answers[i] === oi,
            correct: submitted && q.answer === oi,
            wrong: submitted && answers[i] === oi && q.answer !== oi
          }"
          @click="select(i, oi)"
        >
          <span class="opt-label">{{ String.fromCharCode(65 + oi) }}</span>
          <RichText :text="opt" />
          <span v-if="submitted && q.answer === oi" class="opt-mark">✓</span>
          <span v-if="submitted && answers[i] === oi && q.answer !== oi" class="opt-mark">✗</span>
        </button>
      </div>
      <div v-if="submitted" class="quiz-explain">
        <strong>{{ results[i].correct ? '✓ 回答正确' : '✗ 回答错误' }}</strong>
        <p><RichText :text="q.explain" /></p>
      </div>
    </div>

    <div class="quiz-actions">
      <button
        v-if="!submitted"
        type="button"
        class="btn btn-primary"
        :disabled="!allAnswered"
        @click="submit"
      >
        {{ allAnswered ? '提交答案' : '请先完成所有题目' }}
      </button>
      <button v-else type="button" class="btn btn-ghost" @click="reset">重新作答</button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.quiz-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 24px 28px;
  box-shadow: var(--shadow-card);
}
.quiz-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
  gap: 12px;
  flex-wrap: wrap;
}
.quiz-head h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
  display: flex;
  align-items: center;
  gap: 8px;
}
.quiz-score {
  font-weight: 700;
  color: var(--primary);
  font-size: 14px;
  background: var(--accent-bg);
  padding: 4px 12px;
  border-radius: 999px;
}
.quiz-item { margin-bottom: 26px; }
.quiz-item:last-child { margin-bottom: 0; }
.quiz-question {
  font-size: 15px;
  font-weight: 600;
  margin: 0 0 12px;
  display: flex;
  gap: 10px;
  color: var(--text);
  line-height: 1.6;
}
.q-no {
  background: var(--primary);
  color: var(--on-primary);
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
  margin-top: 2px;
}
.quiz-options {
  display: grid;
  gap: 8px;
}
.quiz-option {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  background: var(--bg);
  border: 1.5px solid transparent;
  border-radius: 999px;
  padding: 10px 18px;
  font-size: 14px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;
  color: var(--text-2);
}
.quiz-option:hover:not(.submitted) {
  border-color: var(--primary);
  color: var(--text);
}
.quiz-option.selected {
  border-color: var(--primary);
  background: var(--accent-bg);
  color: var(--primary);
  font-weight: 600;
}
.quiz-option.correct {
  border-color: var(--green);
  background: var(--correct-bg);
  color: var(--text);
}
.quiz-option.wrong {
  border-color: var(--red);
  background: var(--wrong-bg);
  color: var(--text);
}
.opt-label {
  font-weight: 700;
  font-size: 12px;
  background: var(--card);
  border: 1.5px solid var(--border-strong);
  color: var(--text-2);
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.15s;
}
.quiz-option:hover:not(.submitted) .opt-label {
  border-color: var(--primary);
  color: var(--primary);
}
.quiz-option.selected .opt-label {
  border-color: var(--primary);
  color: var(--primary);
}
.quiz-option.correct .opt-label {
  border-color: var(--green);
  color: var(--green);
}
.quiz-option.wrong .opt-label {
  border-color: var(--red);
  color: var(--red);
}
.opt-mark {
  margin-left: auto;
  font-weight: 800;
  font-size: 16px;
}
.quiz-option.correct .opt-mark { color: var(--green); }
.quiz-option.wrong .opt-mark { color: var(--red); }
.quiz-explain {
  margin-top: 10px;
  background: var(--bg);
  border-radius: 10px;
  padding: 12px 16px;
  font-size: 13px;
  color: var(--text-2);
}
.quiz-explain strong {
  color: var(--primary);
  display: block;
  margin-bottom: 4px;
}
.quiz-explain p { margin: 0; line-height: 1.6; }

/* ============ 操作按钮 ============ */
.quiz-actions {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}
.quiz-actions .btn {
  width: 100%;
  padding: 12px 24px;
  font-size: 15px;
  border-radius: 999px;
  transition: all 0.15s;
}
/* 提交按钮：渐变主按钮（保持 .btn-primary 类以便旧测试 selector 命中） */
.quiz-actions .btn-primary {
  background: var(--btn-gradient);
  color: var(--on-primary);
  box-shadow: var(--shadow-glow);
  border: none;
  font-weight: 600;
}
.quiz-actions .btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
  filter: brightness(1.05);
}
.quiz-actions .btn-primary:disabled {
  background: var(--border);
  color: var(--text-3);
  cursor: not-allowed;
  box-shadow: none;
  filter: none;
  transform: none;
}
.quiz-actions .btn-ghost {
  background: var(--card);
  border: 1px solid var(--border-strong);
  color: var(--text-2);
}
.quiz-actions .btn-ghost:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--accent-bg);
}
</style>
