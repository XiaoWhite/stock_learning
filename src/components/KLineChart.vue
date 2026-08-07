<script setup>
import { computed } from 'vue'

const props = defineProps({
  candles: { type: Array, required: true },
  height: { type: Number, default: 220 }
})

const W = 640
const PAD = { top: 24, right: 24, bottom: 32, left: 40 }

const layout = computed(() => {
  const lows = props.candles.map((c) => c.l)
  const highs = props.candles.map((c) => c.h)
  const min = Math.min(...lows)
  const max = Math.max(...highs)
  const span = max - min || 1
  const innerW = W - PAD.left - PAD.right
  const innerH = props.height - PAD.top - PAD.bottom
  const slot = innerW / props.candles.length
  const bodyW = Math.min(slot * 0.55, 26)

  const y = (v) => PAD.top + ((max - v) / span) * innerH
  const x = (i) => PAD.left + slot * i + slot / 2

  const items = props.candles.map((c, i) => {
    const up = c.c >= c.o
    // A 股习惯红涨绿跌；用 CSS 变量引用，light/dark 主题自动适配
    const color = up ? 'var(--red)' : 'var(--green)'
    const bodyTop = y(Math.max(c.o, c.c))
    const bodyH = Math.max(Math.abs(y(c.o) - y(c.c)), 2)
    return {
      color,
      x: x(i),
      wickX: x(i),
      wickTop: y(c.h),
      wickBottom: y(c.l),
      bodyX: x(i) - bodyW / 2,
      bodyY: bodyTop,
      bodyW,
      bodyH,
      label: c.label || `第${i + 1}根`,
      o: c.o, h: c.h, l: c.l, c: c.c, up
    }
  })

  // Y 轴刻度
  const ticks = []
  const tickCount = 5
  for (let i = 0; i <= tickCount; i++) {
    const v = max - (span * i) / tickCount
    ticks.push({ y: y(v), v })
  }
  return { items, ticks, min, max }
})
</script>

<template>
  <svg :viewBox="`0 0 ${W} ${height}`" class="kline-chart" role="img">
    <g v-for="t in layout.ticks" :key="t.v">
      <line :x1="PAD.left" :x2="W - PAD.right" :y1="t.y" :y2="t.y" class="grid-line" />
      <text :x="PAD.left - 8" :y="t.y + 4" class="axis-label" text-anchor="end">
        {{ t.v.toFixed(1) }}
      </text>
    </g>
    <g v-for="(it, i) in layout.items" :key="i">
      <line :x1="it.wickX" :x2="it.wickX" :y1="it.wickTop" :y2="it.wickBottom" :stroke="it.color" stroke-width="1.5" />
      <rect :x="it.bodyX" :y="it.bodyY" :width="it.bodyW" :height="it.bodyH" :fill="it.color" rx="1.5" />
      <title>
        {{ it.label }}：开盘 {{ it.o }} / 最高 {{ it.h }} / 最低 {{ it.l }} / 收盘 {{ it.c }}
        （{{ it.up ? '阳线·红' : '阴线·绿' }}）
      </title>
    </g>
    <text v-if="candles.length === 1" :x="PAD.left + 4" :y="PAD.top + 14" class="axis-label">
      单根K线示意图（红=阳线/涨，绿=阴线/跌）
    </text>
  </svg>
</template>

<style lang="scss" scoped>
.kline-chart { display: block; }
</style>
