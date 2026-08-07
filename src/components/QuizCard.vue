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
  emit('finish', { score: score.value, total: props.questions.length })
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
        <strong>{{ results[i].correct ? '回答正确' : '回答错误' }}</strong>
        <p><RichText :text="q.explain" /></p>
      </div>
    </div>

    <div class="quiz-actions">
      <button v-if="!submitted" type="button" class="btn btn-primary" :disabled="!allAnswered" @click="submit">
        {{ allAnswered ? '提交答案' : '请先完成所有题目' }}
      </button>
      <button v-else type="button" class="btn btn-ghost" @click="reset">重新作答</button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.quiz-card { margin-top: 32px; border-top: 2px dashed var(--border); padding-top: 24px; }
.quiz-head { display: flex; align-items: center; justify-content: space-between; }
.quiz-head h3 { margin: 0 0 14px; font-size: 20px; }
.quiz-score { font-weight: 700; color: var(--primary); }
.quiz-item { margin-bottom: 26px; }
.quiz-question { font-size: 16px; font-weight: 600; margin: 0 0 12px; display: flex; gap: 8px; }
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
  flex-shrink: 0;
  margin-top: 2px;
}
.quiz-options { display: grid; gap: 8px; }
.quiz-option {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  background: var(--card);
  border: 1.5px solid var(--border);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 15px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.12s;
}
.quiz-option:hover:not(.submitted) { border-color: var(--primary); }
.quiz-option.selected { border-color: var(--primary); background: var(--accent-bg); }
.quiz-option.correct { border-color: var(--green); background: var(--correct-bg); }
.quiz-option.wrong { border-color: var(--red); background: var(--wrong-bg); }
.opt-label { font-weight: 700; color: var(--text-2); }
.opt-mark { margin-left: auto; font-weight: 800; }
.quiz-option.correct .opt-mark { color: var(--green); }
.quiz-option.wrong .opt-mark { color: var(--red); }
.quiz-explain {
  margin-top: 10px;
  background: var(--bg);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 14px;
}
.quiz-explain p { margin: 2px 0 0; }
.quiz-actions { margin-top: 16px; }
</style>
