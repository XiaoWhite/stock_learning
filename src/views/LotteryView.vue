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
        <div class="game-tabs" role="tablist" aria-label="彩票类型" @keydown="handleTabKey">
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
      <span v-if="feedback">{{ feedback }}</span>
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
  --paper: #fff;
  --ink: #142544;
  --muted: #536583;
  --line: #d6e0ef;
  --blue: #234cb2;
  --danger: #a6233c;
  --lime: #d9f779;
  --ball-font: 'Barlow Semi Condensed', 'DIN Alternate', 'Avenir Next Condensed', sans-serif;
  min-height: 100vh;
  min-height: 100svh;
  padding: clamp(22px, 5.5vw, 68px) clamp(16px, 4.5vw, 36px) calc(28px + env(safe-area-inset-bottom, 0px));
  color-scheme: light;
  color: var(--ink);
  background:
    radial-gradient(ellipse 85% 360px at 12% 0%, #dbe8ff, transparent),
    radial-gradient(ellipse 65% 380px at 92% 20%, #e4edff, transparent),
    #f3f6fc;
  font-family: 'Instrument Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  line-height: 1.45;
}

.lottery-content { max-width: 784px; margin-inline: auto; }
.lottery :is(h1, h2, h3, p) { margin: 0; }
.lottery button { font: inherit; touch-action: manipulation; }
.lottery button:enabled { cursor: pointer; }
.lottery :focus-visible { outline: 2px solid var(--blue); outline-offset: 3px; }

.lottery-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-title h1 {
  font-size: clamp(30px, 6.5vw, 46px);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.1;
}

.title-mark {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  color: var(--lime);
  background: #142544;
  box-shadow: 0 6px 14px -8px #142544;
}

.dice-mark {
  display: inline-grid;
  place-items: center;
  width: 19px;
  height: 19px;
  flex: none;
  border: 1.5px solid currentColor;
  border-radius: 5px;
  transform: rotate(-12deg);
}

.dice-mark::before {
  width: 2.5px;
  height: 2.5px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: -4px -4px currentColor, 4px 4px currentColor;
  content: '';
}

.game-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  border: 1px solid #cdd9ed;
  border-radius: 14px;
  background: #e5edfa;
}

.game-tabs button {
  min-height: 44px;
  padding: 4px 20px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}

.game-tabs button[aria-selected='true'] {
  border-color: #cad8ef;
  color: var(--blue);
  background: var(--paper);
  box-shadow: 0 2px 6px rgba(30, 56, 114, 0.08);
}

.picker {
  overflow: hidden;
  border: 1px solid #203354;
  border-radius: 22px;
  box-shadow: 0 16px 32px -18px rgba(20, 37, 68, 0.56);
  scroll-margin-block-start: 12px;
}

.picker-face {
  position: relative;
  display: grid;
  gap: 16px;
  padding: clamp(14px, 3.8vw, 25px);
  overflow: hidden;
  isolation: isolate;
  color: #f4f7ff;
  background:
    radial-gradient(ellipse at 100% 0%, #304d9d, transparent 75%),
    linear-gradient(140deg, #172d57, #101a34 78%);
}

.picker-face::before {
  position: absolute;
  z-index: -1;
  inset: -170px -86px auto auto;
  width: 290px;
  height: 290px;
  border: 1px solid #adc3ff38;
  border-radius: 50%;
  box-shadow: 0 0 0 18px #b7c8ff0d, 0 0 0 38px #b7c8ff0a, 0 0 0 58px #b7c8ff08;
  content: '';
  pointer-events: none;
}

.picker-face h2 {
  margin-bottom: 8px;
  color: #d5e0fb;
  font-size: 14px;
  font-weight: 700;
}

.picker-face :focus-visible { outline-color: var(--lime); }

.current-ticket {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.current-ticket .ticket-zone .ball {
  width: clamp(22px, 7vw, 42px);
  flex: none;
  font-size: clamp(13px, 3.5vw, 21px);
}

.current-ticket .ball:not(.empty-ball) {
  border-color: #ffffff44;
  color: white;
  background: radial-gradient(circle at 32% 17%, var(--ball-glint), var(--ball-accent) 67%);
  box-shadow: inset 0 -2px 0 #101a3444, 0 3px 7px #080f2580;
}

.current-ticket .empty-ball {
  border-color: #7a8caf;
  color: #bac9e9;
  background: #ffffff0c;
}

.current-ticket .zone-separator { color: #b2c3e4; }

.picker-actions {
  padding-top: 14px;
  border-top: 1px dashed #c0d2ff4d;
}

.number-panel { padding: 14px clamp(10px, 2.5vw, 18px); background: var(--paper); }
.lottery .selection-help { margin-bottom: 12px; color: var(--muted); font-size: 13px; }

.zones {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
  gap: 10px;
}

.zone {
  padding: clamp(9px, 1.8vw, 14px);
  border: 1px solid var(--zone-line);
  border-radius: 14px;
  background: var(--zone-bg);
}

.red {
  --ball-accent: #ba2d48;
  --ball-glint: #c94058;
  --ball-soft: #fde9ed;
  --zone-line: #f3dbe1;
  --zone-bg: #fff6f8;
}

.blue {
  --ball-accent: #2356bb;
  --ball-glint: #3b67d4;
  --ball-soft: #e6eeff;
  --zone-line: #dbe5fb;
  --zone-bg: #f5f8ff;
}

.zone h3 {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 15px;
  font-weight: 750;
}

.zone h3 small {
  margin-inline-start: auto;
  color: var(--ball-accent);
  font: 700 14px var(--ball-font);
  font-variant-numeric: tabular-nums;
}

.zone-marker {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ball-accent);
}

.number-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 42px));
  gap: clamp(4px, 1vw, 8px);
  margin-top: 10px;
}

.blue .number-grid { grid-template-columns: repeat(4, minmax(0, 42px)); }

.ball {
  display: inline-grid;
  place-items: center;
  aspect-ratio: 1;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  color: var(--ball-accent);
  background: var(--ball-soft);
  font-family: var(--ball-font);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.lottery .picker-ball {
  appearance: none;
  width: 100%;
  font-family: var(--ball-font);
  font-size: 16px;
  font-weight: 700;
}

.picker-ball[aria-pressed='true'] {
  color: white;
  background: var(--ball-accent);
  box-shadow: inset 0 -2px 0 #101a3436;
}

.picker-ball:disabled {
  color: var(--ball-accent);
  background: var(--zone-bg);
  border-color: var(--zone-line);
}

.empty-ball {
  border-color: var(--line);
  border-style: dashed;
  color: var(--muted);
  background: transparent;
}

.lottery .action {
  min-height: 44px;
  padding: 5px 12px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--paper);
  color: var(--blue);
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}

.lottery .action:disabled { opacity: 0.56; }
.lottery .clear { color: var(--danger); }

.lottery .expand {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding-inline: 8px;
  border-color: #8195c080;
  color: #e5edff;
  background: #ffffff0e;
}

.expand::after {
  width: 6px;
  height: 6px;
  border: solid currentColor;
  border-width: 0 1.5px 1.5px 0;
  content: '';
  transform: translateY(-2px) rotate(45deg);
}

.expand[aria-expanded='true']::after { transform: translateY(2px) rotate(225deg); }

.lottery .generate {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 50px;
  padding-inline: 17px;
  border-color: #e2fb9b;
  color: #172b26;
  background: var(--lime);
}

.picker-actions .generate {
  width: 100%;
  font-size: 16px;
  font-weight: 800;
}

.history { margin-top: clamp(18px, 4.5vw, 32px); }

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.history h2 {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: clamp(17px, 4.5vw, 22px);
  font-weight: 800;
}

.history h2 small {
  padding: 3px 6px;
  border-radius: 6px;
  color: #315088;
  background: #e3ecfc;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.history-actions,
.ticket-actions { display: flex; gap: 6px; }

.lottery .empty {
  display: grid;
  place-items: center;
  min-height: 84px;
  padding: 14px;
  border: 1px dashed #bccbe1;
  border-radius: 15px;
  color: var(--muted);
  background: #ffffff80;
  font-size: 14px;
  text-align: center;
}

.ticket-list {
  display: grid;
  gap: 7px;
  max-height: min(47vh, 420px);
  max-height: min(47svh, 420px);
  margin: 0;
  padding: 1px;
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
  padding: 5px 9px 5px 12px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--paper);
  cursor: pointer;
}

.ticket-list li.is-active {
  border-color: #86a5e5;
  background: #edf3ff;
}

.ticket-list li.is-active::before {
  position: absolute;
  inset-block: 11px;
  inset-inline-start: 3px;
  width: 2px;
  border-radius: 9px;
  background: var(--blue);
  content: '';
}

.ticket-select,
.ticket-zone,
.ticket-numbers { display: flex; align-items: center; }

.ticket-select {
  flex: 1 1 auto;
  min-height: 44px;
  padding: 2px 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  text-align: left;
}

.ticket-numbers { gap: clamp(4px, 1.25vw, 10px); }
.ticket-zone { gap: clamp(3px, 0.9vw, 7px); }
.ticket-zone .ball {
  width: clamp(22px, 4.5vw, 33px);
  font-size: 14px;
  font-weight: 700;
}

.zone-separator { color: var(--muted); font-family: var(--ball-font); font-size: 14px; }

.ticket-actions { gap: 3px; margin-inline-start: auto; }

.lottery .ticket-actions button {
  min-width: 44px;
  min-height: 44px;
  padding: 4px 7px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--blue);
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

.lottery .ticket-actions .ticket-delete { color: var(--danger); }

.feedback {
  position: fixed;
  z-index: 1;
  inset-inline: 16px;
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  text-align: center;
  pointer-events: none;
}

.feedback span {
  display: inline-block;
  padding: 9px 17px;
  border-radius: 11px;
  background: var(--ink);
  color: white;
  font-size: 14px;
  box-shadow: 0 4px 18px #172d5740;
}

.copy-dialog {
  position: fixed;
  z-index: 2;
  inset: 0;
  width: min(calc(100% - 24px), 420px);
  max-height: calc(100% - 24px);
  margin: auto;
  padding: 0;
  overflow: auto;
  border: 1px solid var(--line);
  border-radius: 18px;
  color: var(--ink);
  background: var(--paper);
  box-shadow: 0 14px 50px #14254440;
}

.copy-dialog:not([open]) { display: none; }
.copy-dialog::backdrop { background: #101a3470; }
.copy-dialog-content { display: grid; gap: 12px; padding: 18px; }
.copy-dialog h2 { font-size: 20px; }
.copy-dialog p { color: var(--muted); font-size: 14px; }

.copy-dialog textarea {
  display: block;
  width: 100%;
  min-height: 90px;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--ink);
  background: #f3f6fc;
  font-size: 16px;
  line-height: 1.5;
  user-select: text;
  -webkit-user-select: text;
}

.copy-dialog-actions { display: flex; justify-content: flex-end; gap: 8px; }
.lottery .copy-dialog-actions .action { min-height: 44px; }

@media (hover: hover) and (pointer: fine) {
  .lottery .action:enabled:hover { border-color: currentColor; }
  .lottery .generate:hover { border-color: #e2fb9b; background: #e5ff94; }
  .ticket-list li:hover { border-color: #9eb7e4; }
  .lottery .ticket-actions .ticket-copy:hover { background: #e1eaff; }
  .lottery .ticket-actions .ticket-delete:hover { background: #fce6eb; }
  .number-grid .picker-ball:enabled:hover { border-color: var(--ball-accent); }
}

@media (prefers-reduced-motion: no-preference) {
  .current-ticket .ball:not(.empty-ball) {
    animation: ball-in 210ms ease-out backwards;
    animation-delay: calc(var(--ball-index, 0) * 20ms);
  }

  @keyframes ball-in {
    from { opacity: 0; transform: translateY(4px) scale(0.85); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
}

@media (min-width: 700px) {
  .lottery-header { margin-bottom: 22px; }
  .picker-face {
    grid-template-columns: minmax(0, 1fr) 164px;
    align-items: end;
    gap: 18px;
  }
  .picker-actions {
    padding: 0 0 0 16px;
    border-top: 0;
    border-inline-start: 1px dashed #c0d2ff4d;
  }
}

@media (max-width: 599px) {
  .lottery-header { display: grid; justify-content: stretch; gap: 14px; margin-bottom: 12px; }
  .title-mark { width: 40px; height: 40px; border-radius: 12px; }
  .picker { border-radius: 18px; }
  .zones { grid-template-columns: minmax(0, 1fr); }
  .number-grid,
  .blue .number-grid {
    grid-template-columns: repeat(auto-fill, minmax(38px, 1fr));
    gap: 6px;
  }
  .lottery .history-actions .action { padding-inline: 8px; font-size: 13px; }
  .ticket-list li { padding-inline: 9px; }
  .ticket-list .ticket-numbers { gap: 3px; }
  .ticket-list .ticket-zone { gap: 2px; }
  .ticket-list .ticket-zone .ball { width: clamp(20px, 5.7vw, 27px); }
  .lottery button:enabled:active { filter: brightness(0.92); }
}

@media (max-width: 359px) {
  .current-ticket { gap: 6px; }
  .current-ticket .ticket-numbers { gap: 3px; }
  .current-ticket .ticket-zone { gap: 2px; }
  .history h2 { gap: 4px; }
  .history-actions { gap: 4px; }
}
</style>
