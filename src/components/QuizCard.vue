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
