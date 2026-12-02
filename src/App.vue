<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useProgressStore } from './stores/progress.js'
import { useThemeStore } from './stores/theme.js'

const route = useRoute()
const store = useProgressStore()
const theme = useThemeStore()
const showDisclaimer = ref(!store.disclaimerAccepted)

function accept() {
  store.acceptDisclaimer()
  showDisclaimer.value = false
}
</script>

<template>
  <RouterView v-if="route.meta.standalone" />
  <div v-else-if="route.matched.length" class="app">
    <header class="site-header">
      <div class="container header-inner">
        <RouterLink to="/" class="logo">
          <span class="logo-mark">📈</span>
          <span>股票小白学堂</span>
        </RouterLink>
        <nav class="main-nav">
          <RouterLink to="/">首页</RouterLink>
          <RouterLink to="/courses">课程</RouterLink>
          <RouterLink to="/glossary">术语词典</RouterLink>
          <RouterLink to="/quiz-review">测验回顾</RouterLink>
          <button
            type="button"
            class="theme-toggle"
            @click="theme.toggle()"
            :title="`当前${theme.isDark ? '深色' : '浅色'}主题，点击切换`"
          >
            {{ theme.isDark ? '🌙' : '☀️' }}
          </button>
        </nav>
      </div>
    </header>

    <main class="site-main">
      <RouterView />
    </main>

    <footer class="site-footer">
      <div class="container">
        <p class="footer-disclaimer">
          <strong>免责声明：</strong>本站内容仅供股票基础知识学习参考，不构成任何投资建议、不推荐任何个股或基金。
          投资有风险，入市需谨慎。
        </p>
        <p class="footer-meta">股票小白学堂 · 零基础 A 股入门 · 仅供学习交流</p>
      </div>
    </footer>

    <div v-if="showDisclaimer" class="modal-mask">
      <div class="modal">
        <h2>⚠️ 学习前必读</h2>
        <p>欢迎来到股票小白学堂！请先了解下面几点：</p>
        <ul>
          <li>本网站内容<strong>仅供学习参考</strong>，不构成任何投资建议；</li>
          <li>我们<strong>不推荐任何个股</strong>，也<strong>不承诺任何收益</strong>；</li>
          <li>股票投资有风险，可能亏损甚至大幅亏损本金；</li>
          <li>请只用<strong>闲钱</strong>投资，远离杠杆与「稳赚不赔」的骗局。</li>
        </ul>
        <button type="button" class="btn btn-primary btn-lg" @click="accept">我已了解，开始学习</button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* ---------- Header ---------- */
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--header-bg);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: calc(var(--header-h) - 1px);
}
.logo { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 18px; }
.logo-mark { font-size: 22px; }
.main-nav { display: flex; align-items: center; gap: 6px; }
.main-nav a {
  padding: 8px 14px;
  border-radius: 999px;
  color: var(--text-2);
  font-size: 15px;
  transition: all 0.15s;
}
.main-nav a:hover { color: var(--primary); background: var(--accent-bg); }
.main-nav a.router-link-active { color: var(--primary); background: var(--accent-bg); font-weight: 600; }

.theme-toggle {
  margin-left: 6px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-2);
  font-size: 15px;
  line-height: 1;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;
}
.theme-toggle:hover { color: var(--primary); background: var(--accent-bg); border-color: var(--primary); }

/* ---------- Main / footer ---------- */
.site-main { min-height: calc(100vh - 240px); padding: var(--main-pad-top) 0 60px; }
.site-footer { border-top: 1px solid var(--border); background: var(--card); padding: 28px 0; }
.footer-disclaimer { font-size: 13px; color: var(--text-2); margin: 0 0 8px; }
.footer-meta { font-size: 12px; color: var(--text-3); margin: 0; }

/* ---------- Modal ---------- */
.modal-mask {
  position: fixed;
  inset: 0;
  background: var(--mask);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}
.modal {
  background: var(--card);
  border-radius: 18px;
  max-width: 460px;
  width: 100%;
  padding: 32px;
  box-shadow: var(--shadow-modal);
}
.modal h2 { margin: 0 0 12px; font-size: 22px; }
.modal ul { margin: 0 0 20px; padding-left: 20px; }
.modal li { margin: 6px 0; font-size: 15px; }
.modal .btn { width: 100%; }

/* ---------- Responsive ---------- */
@media (max-width: 860px) {
  .header-inner { flex-direction: column; height: auto; gap: 10px; padding: 12px 0; }
  .main-nav { flex-wrap: wrap; justify-content: center; }
}
</style>
