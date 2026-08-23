<script setup>
import { ref, computed } from 'vue'
import { searchGlossary } from '../data/glossary.js'

const keyword = ref('')
const activeCategory = ref('all')

// 分类配置：key 用于筛选，label 用于 UI 展示，color 用于卡片底部标签配色
const categories = [
  { key: 'all', label: '全部', color: 'var(--primary)' },
  { key: '基础概念', label: '基础概念', color: 'var(--m1)' },
  { key: '技术分析', label: '技术分析', color: 'var(--m4)' },
  { key: '基本面', label: '基本面', color: 'var(--m2)' },
  { key: '风险合规', label: '风险合规', color: 'var(--m6)' }
]

const results = computed(() => searchGlossary(keyword.value, activeCategory.value))

// 词条总数用于副标题中"47 个常用股票术语"的展示
const totalCount = computed(() => searchGlossary('').length)

function colorOf(category) {
  return categories.find((c) => c.key === category)?.color || 'var(--primary)'
}
</script>

<template>
  <div class="glossary page">
    <!-- 面包屑 -->
    <nav class="breadcrumb" aria-label="面包屑">
      <RouterLink to="/">首页</RouterLink>
      <span class="sep">/</span>
      <span class="current">术语词典</span>
    </nav>

    <!-- 页头：大标题 + 副标题 -->
    <header class="page-head">
      <h1>术语词典</h1>
      <p>{{ totalCount }} 个常用股票术语 · 阅读课程时点击正文中的高亮词也可查看</p>
    </header>

    <!-- 搜索框 -->
    <div class="search-box">
      <span class="search-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2" />
          <line x1="16" y1="16" x2="21" y2="21" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </span>
      <input
        v-model="keyword"
        type="search"
        placeholder="搜索术语，如：K线、涨停、市盈率"
        class="search-input"
      />
    </div>

    <!-- 分类标签 -->
    <div class="category-tabs" role="tablist">
      <button
        v-for="c in categories"
        :key="c.key"
        type="button"
        role="tab"
        :aria-selected="activeCategory === c.key"
        class="category-tab"
        :class="{ active: activeCategory === c.key }"
        @click="activeCategory = c.key"
      >
        {{ c.label }}
      </button>
    </div>

    <!-- 词条网格 -->
    <div v-if="results.length" class="glossary-grid">
      <article v-for="g in results" :key="g.term" class="glossary-card">
        <h3 class="glossary-term">{{ g.term }}</h3>
        <p class="glossary-desc">{{ g.short }}</p>
        <span
          v-if="g.category"
          class="glossary-tag"
          :style="{ '--tag-color': colorOf(g.category) }"
        >
          {{ g.category }}
        </span>
      </article>
    </div>

    <p v-else class="empty">
      没有找到「{{ keyword }}」相关的词条，换个关键词或分类试试～
    </p>
  </div>
</template>

<style lang="scss" scoped>
.glossary { padding-bottom: 40px; }

/* ============ 面包屑 ============ */
.breadcrumb {
  font-size: 13px;
  color: var(--text-3);
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.breadcrumb a { color: var(--text-3); transition: color 0.15s; }
.breadcrumb a:hover { color: var(--primary); }
.breadcrumb .sep { opacity: 0.5; }
.breadcrumb .current { color: var(--text-2); }

/* ============ 页头 ============ */
.page-head { margin-bottom: 22px; }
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

/* ============ 搜索框 ============ */
.search-box {
  position: relative;
  margin-bottom: 18px;
}
.search-icon {
  position: absolute;
  left: 18px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: var(--text);
  color: var(--bg);
  pointer-events: none;
}
.search-input {
  width: 100%;
  border: 1px solid var(--border);
  background: var(--card);
  border-radius: var(--radius);
  padding: 14px 18px 14px 58px;
  font-size: 15px;
  font-family: inherit;
  color: var(--text);
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.search-input::placeholder { color: var(--text-3); }
.search-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 4px var(--accent-bg);
}

/* ============ 分类标签 ============ */
.category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;
}
.category-tab {
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-2);
  padding: 7px 18px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;
}
.category-tab:hover {
  color: var(--primary);
  border-color: var(--primary);
}
.category-tab.active {
  color: var(--primary);
  background: var(--accent-bg);
  border-color: var(--primary);
}

/* ============ 词条网格 ============ */
.glossary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.glossary-card {
  position: relative;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 20px 22px 18px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: transform 0.15s, box-shadow 0.15s, border-color 0.15s;
}
.glossary-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-card-hover);
  border-color: var(--border-strong);
}
.glossary-term {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.3;
}
.glossary-desc {
  flex: 1;
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-2);
}
/* 卡片底部彩色分类标签：使用 --tag-color 注入对应模块色 */
.glossary-tag {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  margin-top: 4px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: var(--tag-color, var(--primary));
  background: color-mix(in srgb, var(--tag-color, var(--primary)) 12%, transparent);
}

/* ============ 响应式 ============ */
@media (max-width: 1024px) {
  .glossary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 860px) {
  .page-head h1 { font-size: 26px; }
  .search-input { padding: 12px 16px 12px 54px; font-size: 14px; }
  .search-icon { left: 14px; width: 26px; height: 26px; }
  .glossary-grid { grid-template-columns: 1fr; }
  .category-tabs { gap: 8px; }
  .category-tab { padding: 6px 14px; font-size: 12px; }
}
</style>
