<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

const games = {
  ssq: {
    name: '双色球',
    zones: [
      { key: 'red', name: '红区', limit: 33, count: 6 },
      { key: 'blue', name: '蓝区', limit: 16, count: 1 }
    ]
  },
  dlt: {
    name: '大乐透',
    zones: [
      { key: 'red', name: '前区', limit: 35, count: 5 },
      { key: 'blue', name: '后区', limit: 12, count: 2 }
    ]
  }
}

const gameKeys = Object.keys(games)
const gameKey = ref('ssq')
const tickets = ref([])
const activeId = ref(null)
const activeTicket = computed(() => tickets.value.find(ticket => ticket.id === activeId.value))
const activeGameIndex = computed(() => gameKeys.indexOf(gameKey.value))
const expanded = ref(false)
const picker = ref(null)
const expandButton = ref(null)
const ticketList = ref(null)
const feedback = ref('')
const manualCopy = ref(null)
const copyDialog = ref(null)
const copyField = ref(null)
let copyTrigger
let previousTitle
let nextId = 1
let feedbackTimer
let copyRequest = 0

function sortNumbers(numbers) {
  return numbers.sort((first, second) => first - second)
}

function drawNumbers({ limit, count }) {
  const numbers = Array.from({ length: limit }, (_, index) => index + 1)

  // Fisher-Yates：从末尾开始，在尚未固定的范围内随机交换。
  for (let index = numbers.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const number = numbers[index]
    numbers[index] = numbers[swapIndex]
    numbers[swapIndex] = number
  }

  return sortNumbers(numbers.slice(0, count))
}

function selectGame(key) {
  if (key === gameKey.value) return

  gameKey.value = key
  clearTickets()
}

function handleTabKey(event) {
  const currentIndex = gameKeys.indexOf(gameKey.value)
  const lastIndex = gameKeys.length - 1
  const nextIndex = {
    ArrowLeft: (currentIndex + lastIndex) % gameKeys.length,
    ArrowRight: (currentIndex + 1) % gameKeys.length,
    Home: 0,
    End: lastIndex
  }[event.key]

  if (nextIndex === undefined) return
  event.preventDefault()
  selectGame(gameKeys[nextIndex])
  event.currentTarget.querySelectorAll('[role="tab"]')[nextIndex].focus()
}

function generate() {
  const [red, blue] = games[gameKey.value].zones
  const ticket = {
    id: nextId++,
    red: drawNumbers(red),
    blue: drawNumbers(blue)
  }

  tickets.value.unshift(ticket)
  activeId.value = ticket.id
  if (ticketList.value) ticketList.value.scrollTop = 0
}

async function selectTicket(ticket) {
  activeId.value = ticket.id
  await nextTick()
  picker.value?.scrollIntoView({ block: 'start' })
  expandButton.value?.focus({ preventScroll: true })
}

function isSelected(zone, number) {
  return activeTicket.value?.[zone].includes(number) ?? false
}

function toggleNumber(zone, number) {
  const ticket = activeTicket.value
  if (!ticket) return

  const numbers = ticket[zone.key]
  if (numbers.includes(number)) {
    ticket[zone.key] = numbers.filter(selected => selected !== number)
  } else if (numbers.length < zone.count) {
    ticket[zone.key] = sortNumbers([...numbers, number])
  }
}

function deleteTicket(ticket) {
  tickets.value = tickets.value.filter(item => item.id !== ticket.id)
  if (activeId.value !== ticket.id) return

  activeId.value = tickets.value[0]?.id ?? null
  if (activeId.value === null) expanded.value = false
}

function clearTickets() {
  tickets.value = []
  activeId.value = null
  expanded.value = false
  copyRequest++
  clearTimeout(feedbackTimer)
  feedback.value = ''
  closeCopyDialog()
}

function formatBall(number) {
  return String(number).padStart(2, '0')
}

function formatTicket(ticket) {
  return [ticket.red, ticket.blue].map(zone => zone.map(formatBall).join(', ') || '–').join(' + ')
}

function selectCopyText(textarea) {
  textarea.focus({ preventScroll: true })
  textarea.select()
  textarea.setSelectionRange(0, textarea.value.length)
}

function copyWithTextarea(content) {
  if (!document.execCommand) return false
  const focusedElement = document.activeElement
  const textarea = document.createElement('textarea')
  textarea.value = content
  textarea.readOnly = true
  textarea.tabIndex = -1
  Object.assign(textarea.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    opacity: '0',
    fontSize: '16px',
    pointerEvents: 'none'
  })
  document.body.append(textarea)

  try {
    selectCopyText(textarea)
    return document.execCommand('copy') === true
  } catch {
    return false
  } finally {
    textarea.remove()
    focusedElement?.focus({ preventScroll: true })
  }
}

async function copyNumbers(content, message, trigger) {
  const request = ++copyRequest
  let copied = false
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(content)
      copied = true
    } catch {
      // 某些 WebView 会提供 API，但拒绝写入。
    }
  }

  if (request !== copyRequest) return
  clearTimeout(feedbackTimer)
  if (copied || copyWithTextarea(content)) {
    closeCopyDialog()
    feedback.value = message
    feedbackTimer = setTimeout(() => { feedback.value = '' }, 2400)
    return
  }

  feedback.value = ''
  copyTrigger = trigger
  manualCopy.value = content
  await nextTick()
  if (request !== copyRequest) return
  const dialog = copyDialog.value
  if (dialog && !dialog.open) {
    if (dialog.showModal) dialog.showModal()
    else {
      dialog.setAttribute('open', '')
      dialog.querySelector('[autofocus]')?.focus({ preventScroll: true })
    }
  }
}

function closeCopyDialog() {
  const dialog = copyDialog.value
  if (dialog?.open) {
    if (dialog.close) dialog.close()
    else dialog.removeAttribute('open')
    copyTrigger?.focus({ preventScroll: true })
  }
  manualCopy.value = null
  copyTrigger = null
}

function copyAll(event) {
  const content = tickets.value.map(formatTicket).join('\n')

  copyNumbers(content, `已复制全部 ${tickets.value.length} 注号码`, event.currentTarget)
}

onMounted(() => {
  previousTitle = document.title
  document.title = '彩票选号'
})

onUnmounted(() => {
  document.title = previousTitle
  copyRequest++
  clearTimeout(feedbackTimer)
})
</script>

<template>
  <main class="lottery">
    <div class="lottery-content">
      <header class="lottery-header">
        <div class="page-title">
          <span class="title-mark" aria-hidden="true"><span class="dice-mark"></span></span>
          <h1>彩票选号</h1>
        </div>
        <div
          class="game-tabs"
          role="tablist"
          aria-label="彩票类型"
          :style="{ '--tab-index': activeGameIndex }"
          @keydown="handleTabKey"
        >
          <button
            v-for="(game, key) in games"
            :id="`lottery-tab-${key}`"
            :key="key"
            type="button"
            role="tab"
            :aria-selected="gameKey === key"
            :tabindex="gameKey === key ? 0 : -1"
            aria-controls="lottery-picker"
            @click="selectGame(key)"
          >{{ game.name }}</button>
        </div>
      </header>

      <section
        id="lottery-picker"
        ref="picker"
        class="picker"
        role="tabpanel"
        :aria-labelledby="`lottery-tab-${gameKey}`"
      >
        <div class="picker-face">
          <div>
            <h2 id="lottery-current">当前号码</h2>
            <div class="current-ticket">
              <div class="ticket-numbers" role="group" aria-labelledby="lottery-current">
                <template v-for="(zone, zoneIndex) in games[gameKey].zones" :key="zone.key">
                  <span v-if="zoneIndex" class="zone-separator" aria-hidden="true">+</span>
                  <span class="ticket-zone" :class="zone.key" role="group" :aria-label="zone.name">
                    <span
                      v-for="(number, index) in activeTicket?.[zone.key]"
                      :key="`${activeTicket.id}-${number}`"
                      class="ball"
                      :style="{ '--ball-index': index + zoneIndex * games[gameKey].zones[0].count }"
                    >{{ formatBall(number) }}</span>
                    <span
                      v-for="slot in zone.count - (activeTicket?.[zone.key].length ?? 0)"
                      :key="`empty-${slot}`"
                      class="ball empty-ball"
                      aria-hidden="true"
                    >–</span>
                  </span>
                </template>
              </div>
              <button
                ref="expandButton"
                type="button"
                class="action expand"
                aria-controls="lottery-number-zones"
                :aria-expanded="expanded"
                :disabled="!activeTicket"
                @click="expanded = !expanded"
              >{{ expanded ? '收起' : '展开' }}</button>
            </div>
          </div>
          <div class="picker-actions">
            <button type="button" class="action generate" @click="generate">
              <span class="dice-mark" aria-hidden="true"></span>
              随机生成
            </button>
          </div>
        </div>

        <div v-show="expanded" id="lottery-number-zones" class="number-panel">
          <p class="selection-help">点已选号码取消，再点未选号码补入。</p>
          <div class="zones">
            <div v-for="zone in games[gameKey].zones" :key="zone.key" class="zone" :class="zone.key">
              <h3>
                <span class="zone-marker" aria-hidden="true"></span>
                {{ zone.name }}
                <small>{{ activeTicket?.[zone.key].length ?? 0 }} / {{ zone.count }}</small>
              </h3>
              <div class="number-grid" role="group" :aria-label="`${zone.name}号码`">
                <button
                  v-for="number in zone.limit"
                  :key="number"
                  type="button"
                  class="ball picker-ball"
                  :aria-label="`${zone.name} ${formatBall(number)}`"
                  :aria-pressed="isSelected(zone.key, number)"
                  :disabled="!activeTicket || (!isSelected(zone.key, number) && activeTicket[zone.key].length >= zone.count)"
                  @click="toggleNumber(zone, number)"
                >{{ formatBall(number) }}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="history" aria-labelledby="lottery-history">
        <div class="history-header">
          <h2 id="lottery-history">已生成号码 <small>{{ tickets.length }} 注</small></h2>
          <div class="history-actions">
            <button type="button" class="action" :disabled="!tickets.length" @click="copyAll">复制全部</button>
            <button type="button" class="action clear" :disabled="!tickets.length" @click="clearTickets">清除全部</button>
          </div>
        </div>
        <ul v-if="tickets.length" ref="ticketList" class="ticket-list" tabindex="0" aria-label="已生成号码列表">
          <li
            v-for="ticket in tickets"
            :key="ticket.id"
            :class="{ 'is-active': ticket.id === activeId }"
            @click="selectTicket(ticket)"
          >
            <button
              type="button"
              class="ticket-select"
              :aria-label="`查看号码 ${formatTicket(ticket)}`"
              :aria-pressed="ticket.id === activeId"
            >
              <span class="ticket-numbers">
                <span class="ticket-zone red">
                  <span v-for="number in ticket.red" :key="number" class="ball">{{ formatBall(number) }}</span>
                  <span v-if="!ticket.red.length" class="ball empty-ball">–</span>
                </span>
                <span class="zone-separator" aria-hidden="true">+</span>
                <span class="ticket-zone blue">
                  <span v-for="number in ticket.blue" :key="number" class="ball">{{ formatBall(number) }}</span>
                  <span v-if="!ticket.blue.length" class="ball empty-ball">–</span>
                </span>
              </span>
            </button>
            <div class="ticket-actions">
              <button
                type="button"
                class="ticket-copy"
                :aria-label="`复制号码 ${formatTicket(ticket)}`"
                @click.stop="copyNumbers(formatTicket(ticket), '已复制这一注号码', $event.currentTarget)"
              >复制</button>
              <button
                type="button"
                class="ticket-delete"
                :aria-label="`删除号码 ${formatTicket(ticket)}`"
                @click.stop="deleteTicket(ticket)"
              >删除</button>
            </div>
          </li>
        </ul>
        <p v-else class="empty">还没有生成号码</p>
      </section>
    </div>

    <div class="feedback" role="status">
      <Transition name="toast">
        <span v-if="feedback">{{ feedback }}</span>
      </Transition>
    </div>

    <dialog
      ref="copyDialog"
      class="copy-dialog"
      aria-labelledby="lottery-copy-title"
      aria-describedby="lottery-copy-help"
      @cancel.prevent="closeCopyDialog"
      @keydown.esc.prevent="closeCopyDialog"
    >
      <div v-if="manualCopy" class="copy-dialog-content">
        <h2 id="lottery-copy-title">手动复制</h2>
        <p id="lottery-copy-help">浏览器未能自动复制。全选号码后，可长按文本并选择「复制」。</p>
        <textarea ref="copyField" :value="manualCopy" readonly rows="5" aria-label="待复制号码"></textarea>
        <div class="copy-dialog-actions">
          <button type="button" class="action" autofocus @click="closeCopyDialog">关闭</button>
          <button type="button" class="action generate" @click="selectCopyText(copyField)">全选号码</button>
        </div>
      </div>
    </dialog>
  </main>
</template>

<style lang="scss" scoped>
.lottery {
  --font-ui: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display',
    'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Segoe UI', sans-serif;
  --font-rounded: ui-rounded, 'SF Pro Rounded', 'SF Pro Display', -apple-system,
    BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', sans-serif;

  --ink: #1d1d1f;
  --muted: #6e6e73;
  --subtle: #86868b;
  --fill: rgba(118, 118, 128, 0.12);
  --fill-strong: rgba(118, 118, 128, 0.2);
  --accent-ink: #0062cc;
  --danger: #c3261f;
  --focus: rgba(0, 113, 227, 0.55);
  --ball-font: var(--font-rounded);
  --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  --ease-spring: cubic-bezier(0.32, 0.72, 0, 1);

  min-height: 100vh;
  min-height: 100svh;
  padding: clamp(24px, 5vw, 64px) clamp(16px, 4.5vw, 36px) calc(32px + env(safe-area-inset-bottom, 0px));
  color-scheme: light;
  color: var(--ink);
  background:
    radial-gradient(90% 55% at 10% -12%, rgba(0, 113, 227, 0.1), transparent 62%),
    radial-gradient(70% 45% at 100% 0%, rgba(255, 59, 48, 0.055), transparent 58%),
    #f5f5f7;
  font-family: var(--font-ui);
  font-size: 15px;
  line-height: 1.5;
  letter-spacing: -0.011em;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.lottery-content { max-width: 784px; margin-inline: auto; }
.lottery :is(h1, h2, h3, p) { margin: 0; }
.lottery :is(h1, h2, h3) { font-optical-sizing: auto; }
.lottery button {
  font: inherit;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  -webkit-user-select: none;
}
.lottery button:enabled { cursor: pointer; }
.lottery button:disabled { cursor: default; }
.lottery :focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }

/* ---------- 页头 ---------- */
.lottery-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 13px;
  min-width: 0;
}

.page-title h1 {
  font-size: clamp(30px, 5.5vw, 44px);
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.08;
}

.title-mark {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  flex: none;
  border-radius: 14px;
  color: #fff;
  background: linear-gradient(180deg, #3a3a3c 0%, #1c1c1e 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.25),
    0 10px 24px -14px rgba(0, 0, 0, 0.6);
}

.dice-mark {
  display: inline-grid;
  place-items: center;
  width: 19px;
  height: 19px;
  flex: none;
  border: 1.5px solid currentColor;
  border-radius: 5px;
  transform: rotate(-10deg);
}

.dice-mark::before {
  width: 2.5px;
  height: 2.5px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: -4px -4px currentColor, 4px 4px currentColor;
  content: '';
}

/* ---------- 分段控件 ---------- */
.game-tabs {
  --tab-index: 0;
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  flex: none;
  padding: 3px;
  border-radius: 13px;
  background: rgba(118, 118, 128, 0.12);
  box-shadow: inset 0 0 0 1px rgba(60, 60, 67, 0.06);
  isolation: isolate;
}

.game-tabs::before {
  position: absolute;
  z-index: -1;
  inset: 3px auto 3px 3px;
  width: calc((100% - 6px) / 2);
  border-radius: 10px;
  background: #fff;
  box-shadow:
    0 3px 8px rgba(0, 0, 0, 0.12),
    0 0.5px 0 rgba(0, 0, 0, 0.04);
  content: '';
  transform: translateX(calc(var(--tab-index) * 100%));
  transition: transform 0.36s var(--ease-spring);
}

.game-tabs button {
  position: relative;
  z-index: 1;
  min-height: 44px;
  padding: 0 22px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  transition: color 0.2s ease, opacity 0.16s ease;
}

.game-tabs button[aria-selected='true'] { color: var(--ink); }
.game-tabs button:active { opacity: 0.55; }

/* ---------- 选号卡 ---------- */
.picker {
  overflow: hidden;
  border-radius: 26px;
  background: #1c1c1e;
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.08),
    0 32px 64px -36px rgba(0, 0, 0, 0.5);
  scroll-margin-block-start: 16px;
}

.picker-face {
  position: relative;
  display: grid;
  gap: 18px;
  padding: clamp(18px, 3.6vw, 26px);
  overflow: hidden;
  color: #f5f5f7;
  background:
    radial-gradient(100% 150% at 100% 0%, rgba(10, 132, 255, 0.34), transparent 60%),
    radial-gradient(90% 130% at 0% 110%, rgba(255, 69, 58, 0.2), transparent 58%),
    #1c1c1e;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.09);
}

.picker-face h2 {
  margin-bottom: 9px;
  color: rgba(235, 235, 245, 0.6);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.picker-face :focus-visible { outline-color: #64d2ff; }

.current-ticket {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.current-ticket .ticket-numbers { gap: clamp(5px, 1.3vw, 10px); }
.current-ticket .ticket-zone { gap: clamp(4px, 1vw, 7px); }

.current-ticket .ticket-zone .ball {
  width: clamp(28px, 7vw, 43px);
  flex: none;
  font-size: clamp(14px, 3.5vw, 20px);
  font-weight: 600;
}

.current-ticket .ball:not(.empty-ball) {
  color: #fff;
  background:
    radial-gradient(120% 120% at 30% 0%, rgba(255, 255, 255, 0.22), transparent 55%),
    var(--ball-accent);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.25),
    0 4px 10px -4px rgba(0, 0, 0, 0.55);
}

.current-ticket .ball.empty-ball {
  color: rgba(235, 235, 245, 0.4);
  background: rgba(255, 255, 255, 0.07);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
}

.picker-face .zone-separator { color: rgba(235, 235, 245, 0.4); }

.picker-actions { display: flex; }
.picker-actions .generate { width: 100%; }

/* ---------- 通用按钮 ---------- */
.lottery .action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: 999px;
  background: var(--fill);
  color: var(--ink);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    transform 0.16s var(--ease-out),
    box-shadow 0.2s ease,
    filter 0.2s ease;
}

.lottery .action:disabled { opacity: 0.4; }
.lottery .action:enabled:active { transform: scale(0.95); }
.lottery .clear { color: var(--danger); }

/* 深色卡上的玻璃胶囊按钮 */
.lottery .expand {
  gap: 7px;
  padding: 0 14px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: rgba(255, 255, 255, 0.92);
  background: rgba(255, 255, 255, 0.1);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
  font-size: 13px;
}

.lottery .expand:enabled:active { background: rgba(255, 255, 255, 0.2); }

.expand::after {
  width: 6px;
  height: 6px;
  border: solid currentColor;
  border-width: 0 1.5px 1.5px 0;
  content: '';
  transform: translateY(-2px) rotate(45deg);
  transition: transform 0.3s var(--ease-spring);
}

.expand[aria-expanded='true']::after { transform: translateY(2px) rotate(225deg); }

/* 主操作：系统蓝填充按钮 */
.lottery .generate {
  min-height: 52px;
  padding: 0 20px;
  border: 0;
  border-radius: 15px;
  color: #fff;
  background: linear-gradient(180deg, #0077ed 0%, #0071e3 48%, #0062cc 100%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.24),
    0 10px 24px -12px rgba(0, 113, 227, 0.8);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.lottery .generate:enabled:active {
  transform: scale(0.98);
  filter: brightness(0.96);
}

/* ---------- 号码面板 ---------- */
.number-panel {
  padding: clamp(14px, 2.6vw, 20px);
  background: #f2f2f7;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.lottery .selection-help {
  margin-bottom: 12px;
  color: var(--muted);
  font-size: 13px;
  letter-spacing: 0;
}

.zones {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
  gap: 12px;
}

.zone {
  padding: clamp(12px, 2vw, 16px);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.red {
  --tint: #e0302a;
  --tint-ink: #c3261f;
  --tint-soft: rgba(224, 48, 42, 0.1);
  --ball-accent: #e0302a;
}

.blue {
  --tint: #0071e3;
  --tint-ink: #0062cc;
  --tint-soft: rgba(0, 113, 227, 0.1);
  --ball-accent: #0071e3;
}

.picker-face .red { --ball-accent: #ff453a; }
.picker-face .blue { --ball-accent: #0a84ff; }

.zone h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.zone h3 small {
  margin-inline-start: auto;
  color: var(--tint-ink);
  font: 600 13px var(--ball-font);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

.zone-marker {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--tint);
  box-shadow: 0 0 0 4px var(--tint-soft);
}

.number-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 46px));
  justify-content: space-between;
  gap: clamp(5px, 1vw, 8px);
  margin-top: 12px;
}

.blue .number-grid { grid-template-columns: repeat(4, minmax(0, 46px)); }

.ball {
  display: inline-grid;
  place-items: center;
  aspect-ratio: 1;
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: var(--ink);
  background: var(--fill);
  font-family: var(--ball-font);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.lottery .picker-ball {
  appearance: none;
  width: 100%;
  background: rgba(118, 118, 128, 0.1);
  font-family: var(--ball-font);
  font-size: 16px;
  font-weight: 600;
  transition:
    background-color 0.18s ease,
    color 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.16s var(--ease-out),
    opacity 0.18s ease;
}

.picker-ball[aria-pressed='true'] {
  color: #fff;
  background: var(--tint);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24);
}

.picker-ball:disabled {
  color: rgba(60, 60, 67, 0.42);
  background: rgba(118, 118, 128, 0.08);
}

.picker-ball:enabled:active {
  transform: scale(0.9);
  transition-duration: 0.08s;
}

.empty-ball {
  color: var(--subtle);
  background: rgba(118, 118, 128, 0.08);
}

/* ---------- 历史号码 ---------- */
.history { margin-top: clamp(22px, 4.5vw, 36px); }

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}

.history h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: clamp(19px, 3.4vw, 24px);
  font-weight: 700;
  letter-spacing: -0.02em;
}

.history h2 small {
  padding: 3px 9px;
  border-radius: 999px;
  color: #636368;
  background: var(--fill);
  font: 600 12px var(--font-ui);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0;
  white-space: nowrap;
}

.history-actions,
.ticket-actions { display: flex; gap: 8px; }

.lottery .empty {
  display: grid;
  place-items: center;
  min-height: 96px;
  padding: 18px;
  border-radius: 20px;
  color: var(--muted);
  background: rgba(255, 255, 255, 0.7);
  box-shadow: inset 0 0 0 1px rgba(60, 60, 67, 0.06);
  font-size: 14px;
  letter-spacing: 0;
  text-align: center;
}

.ticket-list {
  display: grid;
  gap: 8px;
  max-height: min(47vh, 440px);
  max-height: min(47svh, 440px);
  margin: 0;
  padding: 2px;
  overflow: auto;
  list-style: none;
}

.ticket-list:focus-visible { outline-offset: -2px; }

.ticket-list li {
  position: relative;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  padding: 6px 8px 6px 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.85);
  box-shadow:
    inset 0 0 0 1px rgba(60, 60, 67, 0.06),
    0 1px 2px rgba(0, 0, 0, 0.03);
  cursor: pointer;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}

.ticket-list li.is-active {
  background: rgba(0, 113, 227, 0.08);
  box-shadow: inset 0 0 0 1px rgba(0, 113, 227, 0.26);
}

.ticket-select,
.ticket-zone,
.ticket-numbers { display: flex; align-items: center; }

.ticket-select {
  flex: 1 1 auto;
  min-height: 44px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  text-align: left;
}

.ticket-numbers { gap: clamp(5px, 1.25vw, 10px); }
.ticket-zone { gap: clamp(4px, 0.9vw, 7px); }

.ticket-zone .ball {
  width: clamp(24px, 4.4vw, 34px);
  color: var(--tint-ink);
  background: var(--tint-soft);
  font-size: 14px;
  font-weight: 600;
}

.zone-separator {
  color: var(--muted);
  font-family: var(--ball-font);
  font-size: 14px;
}

.ticket-actions { gap: 2px; margin-inline-start: auto; }

.lottery .ticket-actions button {
  min-width: 44px;
  min-height: 44px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--accent-ink);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  transition:
    background-color 0.18s ease,
    color 0.18s ease,
    transform 0.15s var(--ease-out);
}

.lottery .ticket-actions .ticket-delete { color: var(--danger); }
.lottery .ticket-actions button:active { transform: scale(0.94); }

/* ---------- 反馈 HUD ---------- */
.feedback {
  position: fixed;
  z-index: 3;
  inset-inline: 16px;
  bottom: calc(20px + env(safe-area-inset-bottom, 0px));
  text-align: center;
  pointer-events: none;
}

.feedback span {
  display: inline-block;
  padding: 11px 20px;
  border-radius: 999px;
  color: #fff;
  background: rgba(28, 28, 30, 0.84);
  box-shadow:
    0 16px 40px -14px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0;
}

.toast-enter-active { transition: opacity 0.22s ease, transform 0.36s var(--ease-spring); }
.toast-leave-active { transition: opacity 0.18s ease, transform 0.22s ease; }
.toast-enter-from,
.toast-leave-to { opacity: 0; transform: translateY(10px) scale(0.94); }

/* ---------- 手动复制弹窗 ---------- */
.copy-dialog {
  position: fixed;
  z-index: 4;
  inset: 0;
  width: min(calc(100% - 32px), 420px);
  max-height: calc(100% - 32px);
  margin: auto;
  padding: 0;
  overflow: auto;
  border: 0;
  border-radius: 24px;
  color: var(--ink);
  background: rgba(255, 255, 255, 0.82);
  box-shadow:
    0 40px 100px -20px rgba(0, 0, 0, 0.35),
    0 2px 8px rgba(0, 0, 0, 0.08);
  -webkit-backdrop-filter: blur(36px) saturate(180%);
  backdrop-filter: blur(36px) saturate(180%);
}

.copy-dialog:not([open]) { display: none; }
.copy-dialog[open] { animation: dialog-in 0.34s var(--ease-spring); }

.copy-dialog::backdrop {
  background: rgba(16, 16, 18, 0.3);
  -webkit-backdrop-filter: blur(3px);
  backdrop-filter: blur(3px);
  animation: backdrop-in 0.28s ease;
}

.copy-dialog-content { display: grid; gap: 14px; padding: 22px; }
.copy-dialog h2 { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; }
.copy-dialog p { color: var(--muted); font-size: 14px; letter-spacing: 0; }

.copy-dialog textarea {
  display: block;
  width: 100%;
  min-height: 90px;
  padding: 12px;
  border: 0;
  border-radius: 12px;
  color: var(--ink);
  background: rgba(118, 118, 128, 0.09);
  box-shadow: inset 0 0 0 1px rgba(60, 60, 67, 0.09);
  font-family: var(--font-ui);
  font-size: 16px;
  line-height: 1.5;
  resize: none;
  user-select: text;
  -webkit-user-select: text;
}

.copy-dialog-actions { display: flex; gap: 8px; margin-top: 2px; }
.copy-dialog-actions .action { flex: 1 1 0; min-height: 44px; padding-inline: 12px; }
.copy-dialog-actions .generate {
  min-height: 44px;
  border-radius: 999px;
  box-shadow: none;
  font-size: 14px;
}

@keyframes dialog-in {
  from { opacity: 0; transform: scale(0.94) translateY(10px); }
  to { opacity: 1; transform: none; }
}

@keyframes backdrop-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* ---------- 指针设备悬停 ---------- */
@media (hover: hover) and (pointer: fine) {
  .game-tabs button[aria-selected='false']:hover { color: #3a3a3c; }
  .lottery .action:enabled:hover { background: var(--fill-strong); }
  .lottery .expand:enabled:hover {
    background: rgba(255, 255, 255, 0.17);
    border-color: rgba(255, 255, 255, 0.22);
  }
  .lottery .generate:enabled:hover {
    background: linear-gradient(180deg, #0077ed 0%, #0071e3 48%, #0062cc 100%);
    filter: brightness(1.06);
  }
  .lottery .clear:enabled:hover { background: rgba(224, 48, 42, 0.12); }
  .number-grid .picker-ball:enabled:hover { background: var(--fill-strong); }
  .number-grid .picker-ball[aria-pressed='true']:enabled:hover {
    background: var(--tint);
    filter: brightness(1.05);
  }
  .ticket-list li:hover {
    background: #fff;
    box-shadow:
      inset 0 0 0 1px rgba(60, 60, 67, 0.12),
      0 4px 12px -8px rgba(0, 0, 0, 0.15);
  }
  .ticket-list li.is-active:hover {
    background: rgba(0, 113, 227, 0.09);
    box-shadow: inset 0 0 0 1px rgba(0, 113, 227, 0.28);
  }
  .lottery .ticket-actions .ticket-copy:hover { background: rgba(0, 113, 227, 0.1); }
  .lottery .ticket-actions .ticket-delete:hover { background: rgba(224, 48, 42, 0.1); }
}

.ticket-list li:active { background: rgba(118, 118, 128, 0.14); }
.ticket-list li.is-active:active { background: rgba(0, 113, 227, 0.12); }

/* ---------- 动效 ---------- */
@media (prefers-reduced-motion: no-preference) {
  .current-ticket .ball:not(.empty-ball) {
    animation: ball-in 0.34s var(--ease-out) backwards;
    animation-delay: calc(var(--ball-index, 0) * 24ms);
  }

  @keyframes ball-in {
    from { opacity: 0; transform: scale(0.8); }
    to { opacity: 1; transform: scale(1); }
  }
}

@media (prefers-reduced-motion: reduce) {
  .game-tabs::before { transition: none; }
  .expand::after { transition: none; }
  .current-ticket .ball { animation: none; }
  .lottery .action,
  .lottery .picker-ball,
  .lottery .ticket-actions button { transition: none; }
  .copy-dialog[open],
  .copy-dialog::backdrop { animation: none; }
  .toast-enter-active,
  .toast-leave-active { transition: opacity 0.2s ease; }
  .toast-enter-from,
  .toast-leave-to { transform: none; }
}

@media (prefers-reduced-transparency: reduce) {
  .lottery .expand {
    background: rgba(255, 255, 255, 0.18);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .feedback span {
    background: #1c1c1e;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
  .copy-dialog {
    background: #fff;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

@media (prefers-contrast: more) {
  .game-tabs { box-shadow: inset 0 0 0 1px rgba(60, 60, 67, 0.4); }
  .ticket-list li,
  .lottery .empty { box-shadow: inset 0 0 0 1px rgba(60, 60, 67, 0.3); }
  .picker-ball:not([aria-pressed='true']) { background: rgba(118, 118, 128, 0.22); }
}

/* ---------- 响应式 ---------- */
@media (min-width: 700px) {
  .lottery-header { margin-bottom: 24px; }
  .picker-face {
    grid-template-columns: minmax(0, 1fr) 176px;
    align-items: end;
    gap: 20px;
  }
}

@media (max-width: 599px) {
  .lottery-header {
    display: grid;
    justify-content: stretch;
    gap: 14px;
    margin-bottom: 14px;
  }
  .page-title { gap: 11px; }
  .title-mark { width: 42px; height: 42px; border-radius: 12px; }
  .dice-mark { width: 18px; height: 18px; }
  .game-tabs { width: 100%; }
  .game-tabs button { padding-inline: 12px; }
  .picker { border-radius: 22px; }
  .picker-face { gap: 16px; }
  .zones { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .number-grid,
  .blue .number-grid {
    grid-template-columns: repeat(auto-fill, minmax(40px, 1fr));
    justify-content: stretch;
    gap: 7px;
  }
  .lottery .picker-ball { font-size: 15px; }
  .lottery .history-actions { gap: 6px; }
  .lottery .history-actions .action { padding-inline: 13px; font-size: 13px; }
  .ticket-list li { padding-inline: 10px; }
  .ticket-list .ticket-numbers { gap: 4px; }
  .ticket-list .ticket-zone { gap: 3px; }
  .ticket-list .ticket-zone .ball { width: clamp(21px, 5.6vw, 28px); font-size: 13px; }
  .lottery .ticket-actions button { padding-inline: 9px; }
  .copy-dialog { width: min(calc(100% - 24px), 420px); border-radius: 22px; }
}

@media (max-width: 399px) {
  .current-ticket .ticket-zone .ball { width: 26px; font-size: 13px; }
  .current-ticket { gap: 10px; }
  .current-ticket .ticket-numbers { gap: 4px; }
  .current-ticket .ticket-zone { gap: 3px; }
  .lottery .expand { padding-inline: 10px; }
}

@media (max-width: 359px) {
  .current-ticket { gap: 8px; }
  .current-ticket .ticket-numbers { gap: 3px; }
  .current-ticket .ticket-zone { gap: 2px; }
  .current-ticket .ticket-zone .ball { width: 22px; font-size: 12px; }
  .lottery .expand { min-height: 40px; padding-inline: 10px; font-size: 12px; }
  .expand::after { width: 5px; height: 5px; }
  .history h2 { gap: 5px; font-size: 19px; }
  .history-actions { gap: 4px; }
  .lottery .history-actions .action { padding-inline: 10px; font-size: 12px; }
  .ticket-list .ticket-zone .ball { width: 20px; font-size: 12px; }
  .lottery .ticket-actions button { min-width: 40px; padding-inline: 7px; font-size: 12px; }
}
</style>
