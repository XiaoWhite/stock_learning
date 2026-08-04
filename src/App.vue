<script setup>
import { ref } from 'vue'
import { useProgressStore } from './stores/progress.js'

const store = useProgressStore()
const showDisclaimer = ref(!store.disclaimerAccepted)

function accept() {
  store.acceptDisclaimer()
  showDisclaimer.value = false
}
</script>

<template>
  <div class="app">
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
