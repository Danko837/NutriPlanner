<script setup>
// ProgressChart – čiarový graf v čistom SVG, bez knižnice.
//
// Princíp: každý bod má x (poradie) a y (hodnota). Hodnoty prepočítame na percentá
// výšky a šírky grafu a z nich poskladáme SVG cestu "M x y L x y ...".
// SVG má viewBox 0–100 a preserveAspectRatio="none", takže sa roztiahne na
// ľubovoľnú šírku. Body, popisky a tooltip sú HTML prvky umiestnené v percentách,
// preto sa pri roztiahnutí nedeformujú.
import { computed, ref, useId } from 'vue'
import { formatNumber } from '@/utils/format'

const props = defineProps({
  // [{ label: '5. 12.', value: 82.4 }, ...] – aspoň 1 bod; prázdny stav rieši rodič
  points: { type: Array, required: true },
  unit: { type: String, default: '' },
  color: { type: String, default: 'var(--color-accent)' },
  goal: { type: Number, default: null }, // voliteľná čiara cieľa
  height: { type: Number, default: 220 }, // výška v px
})

const gradientId = useId()

// Rozsah osi Y s rezervou, aby čiara nebola nalepená na okraji
const range = computed(() => {
  const values = props.points.map((point) => point.value)
  if (props.goal !== null) values.push(props.goal)
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (min === max) {
    min -= 1
    max += 1
  }
  const padding = (max - min) * 0.15
  return { min: min - padding, max: max + padding }
})

// Prepočet hodnoty na percentá (0 = hore, 100 = dole)
function toY(value) {
  const { min, max } = range.value
  return 100 - ((value - min) / (max - min)) * 100
}

function toX(index) {
  return props.points.length === 1 ? 50 : (index / (props.points.length - 1)) * 100
}

const coords = computed(() =>
  props.points.map((point, index) => ({ ...point, x: toX(index), y: toY(point.value) })),
)

// "M 0 40 L 25 35 L 50 30 ..."
const linePath = computed(() =>
  coords.value.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' '),
)

// Plocha pod čiarou: rovnaká cesta, len uzavretá dole
const areaPath = computed(() => `${linePath.value} L ${coords.value.at(-1).x} 100 L ${coords.value[0].x} 100 Z`)

const goalY = computed(() => (props.goal === null ? null : toY(props.goal)))

// Popisky osi Y: horná, stredná, dolná hodnota (veľké čísla bez desatín)
const yLabels = computed(() => {
  const { min, max } = range.value
  const decimals = max >= 100 ? 0 : 1
  return [max, (min + max) / 2, min].map((value) => ({ value: formatNumber(value, decimals), y: toY(value) }))
})

// --- Tooltip: najbližší bod k pozícii myši alebo prsta ---
const activeIndex = ref(null)

function onPointerMove(event) {
  const rect = event.currentTarget.getBoundingClientRect()
  const ratio = (event.clientX - rect.left) / rect.width
  activeIndex.value = Math.round(ratio * (props.points.length - 1))
}

const activePoint = computed(() => (activeIndex.value === null ? null : coords.value[activeIndex.value]))
</script>

<template>
  <div class="chart" :style="{ '--chart-color': color, height: `${height}px` }">
    <div class="chart__y" aria-hidden="true">
      <span v-for="label in yLabels" :key="label.y" :style="{ top: `${label.y}%` }">
        {{ label.value }}
      </span>
    </div>

    <div
      class="chart__plot"
      role="img"
      :aria-label="`Graf: ${points.length} hodnôt, posledná ${formatNumber(points.at(-1).value)} ${unit}`"
      @pointermove="onPointerMove"
      @pointerleave="activeIndex = null"
    >
      <svg class="chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.25" />
            <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
          </linearGradient>
        </defs>

        <!-- vodorovné pomocné čiary -->
        <line v-for="label in yLabels" :key="label.y" x1="0" x2="100" :y1="label.y" :y2="label.y" class="chart__grid" />

        <line v-if="goalY !== null" x1="0" x2="100" :y1="goalY" :y2="goalY" class="chart__goal" />

        <path v-if="points.length > 1" :d="areaPath" :fill="`url(#${gradientId})`" />
        <path v-if="points.length > 1" :d="linePath" class="chart__line" />
      </svg>

      <span v-if="goalY !== null" class="chart__goal-label" :style="{ top: `${goalY}%` }">
        cieľ {{ formatNumber(goal) }} {{ unit }}
      </span>

      <!-- posledný bod je zvýraznený stále -->
      <span class="chart__dot chart__dot--last" :style="{ left: `${coords.at(-1).x}%`, top: `${coords.at(-1).y}%` }"></span>

      <template v-if="activePoint">
        <span class="chart__cursor" :style="{ left: `${activePoint.x}%` }"></span>
        <span class="chart__dot" :style="{ left: `${activePoint.x}%`, top: `${activePoint.y}%` }"></span>
        <span
          class="chart__tooltip"
          :class="{ 'chart__tooltip--left': activePoint.x > 70 }"
          :style="{ left: `${activePoint.x}%`, top: `${activePoint.y}%` }"
        >
          <strong class="num">{{ formatNumber(activePoint.value) }} {{ unit }}</strong>
          <span>{{ activePoint.label }}</span>
        </span>
      </template>
    </div>

    <div class="chart__x" aria-hidden="true">
      <span>{{ points[0].label }}</span>
      <span v-if="points.length > 1">{{ points.at(-1).label }}</span>
    </div>
  </div>
</template>

<style scoped>
.chart {
  display: grid;
  grid-template-columns: 44px 1fr;
  grid-template-rows: 1fr auto;
  gap: var(--space-2) var(--space-2);
  color: var(--chart-color);
}

.chart__y {
  position: relative;
  font-size: var(--text-xs);
  color: var(--color-text-faint);
}

.chart__y span {
  position: absolute;
  right: 0;
  transform: translateY(-50%);
  font-variant-numeric: tabular-nums;
}

.chart__plot {
  position: relative;
  min-height: 0;
  touch-action: pan-y; /* na mobile ostane posúvanie stránky */
  cursor: crosshair;
}

/* Absolútne umiestnenie: SVG s viewBox 0–100 by inak malo pomer strán 1:1
   a natiahlo by graf do výšky. Takto vyplní presne rámček grafu. */
.chart__svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.chart__grid {
  stroke: var(--color-border);
  stroke-width: 1;
  vector-effect: non-scaling-stroke; /* hrúbka čiary sa neroztiahne s grafom */
}

.chart__goal {
  stroke: var(--color-text-muted);
  stroke-width: 1;
  stroke-dasharray: 4 4;
  vector-effect: non-scaling-stroke;
}

.chart__goal-label {
  position: absolute;
  right: 0;
  transform: translateY(-120%);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.chart__line {
  fill: none;
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linejoin: round;
  stroke-linecap: round;
  vector-effect: non-scaling-stroke;
}

.chart__dot {
  position: absolute;
  width: 10px;
  height: 10px;
  border: 2px solid var(--color-bg);
  border-radius: var(--radius-full);
  background-color: currentColor;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.chart__dot--last {
  box-shadow: 0 0 0 4px color-mix(in srgb, currentColor 25%, transparent);
}

.chart__cursor {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background-color: var(--color-border-strong);
  pointer-events: none;
}

.chart__tooltip {
  position: absolute;
  z-index: 2;
  display: grid;
  padding: var(--space-1) var(--space-2);
  background-color: var(--color-surface-3);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  white-space: nowrap;
  transform: translate(10px, -120%);
  pointer-events: none;
}

.chart__tooltip--left {
  transform: translate(calc(-100% - 10px), -120%);
}

.chart__tooltip strong {
  font-size: var(--text-base);
  color: var(--color-text);
}

.chart__x {
  grid-column: 2;
  display: flex;
  justify-content: space-between;
  font-size: var(--text-xs);
  color: var(--color-text-faint);
}
</style>
