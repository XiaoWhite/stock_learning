<script setup>
import { ref, computed } from 'vue'
import { searchGlossary } from '../data/glossary.js'

const keyword = ref('')
const results = computed(() => searchGlossary(keyword.value))
</script>

<template>
  <div class="glossary page">
    <header class="page-head">
      <h1>术语词典</h1>
      <p>遇到看不懂的词，来这里查：一句话解释 + 生活化类比</p>
    </header>

    <div class="search-box">
      <input
        v-model="keyword"
        type="search"
        placeholder="搜索术语，如：K线、市盈率、T+1…"
        class="search-input"
      />
    </div>

    <p class="glossary-count">共 {{ results.length }} 个词条</p>

    <div class="glossary-grid">
      <article v-for="g in results" :key="g.term" class="glossary-card">
        <h3>{{ g.term }}</h3>
        <p class="glossary-short">{{ g.short }}</p>
        <p class="glossary-analogy">💡 {{ g.analogy }}</p>
        <div v-if="g.related?.length" class="glossary-related">
          <RouterLink v-for="r in g.related" :key="r" to="/glossary" class="related-chip">{{ r }}</RouterLink>
        </div>
      </article>
    </div>

    <p v-if="!results.length" class="empty">没有找到「{{ keyword }}」相关的词条，换个关键词试试～</p>
  </div>
</template>

<style lang="scss" scoped>
.search-box { margin-bottom: 16px; }
.search-input {
  width: 100%;
  max-width: 460px;
  border: 1.5px solid var(--border);
  border-radius: 999px;
  padding: 10px 20px;
  font-size: 15px;
  font-family: inherit;
  outline: none;
  transition: border-color 0.15s;
}
.search-input:focus { border-color: var(--primary); }
.glossary-count { color: var(--text-2); font-size: 13px; margin: 0 0 16px; }
.glossary-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
.glossary-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px;
  box-shadow: var(--shadow);
}
.glossary-card h3 { margin: 0 0 8px; font-size: 18px; color: var(--primary); }
.glossary-short { margin: 0 0 10px; font-size: 14px; }
.glossary-analogy { margin: 0 0 10px; font-size: 13px; color: var(--text-2); background: var(--bg); border-radius: 8px; padding: 8px 10px; }
.glossary-related { display: flex; flex-wrap: wrap; gap: 6px; }
</style>
