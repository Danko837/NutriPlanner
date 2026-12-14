<script setup>
import { computed } from 'vue'
import { formatNumber } from '@/utils/format'

const props = defineProps({
  label: { type: String, required: true },
  value: { type: Number, required: true },
  goal: { type: Number, required: true },
  unit: { type: String, default: 'g' },
  color: { type: String, default: 'var(--color-accent)' },
})

const percent = computed(() => (props.goal > 0 ? Math.min(100, (props.value / props.goal) * 100) : 0))

const remaining = computed(() => props.goal - props.value)
const isOver = computed(() => props.goal > 0 && props.value > props.goal)
</script>

<template>
  <div class="macro-bar">
    <div class="macro-bar__top">
      <span class="macro-bar__label">
        <span class="macro-bar__dot" :style="{ backgroundColor: color }" aria-hidden="true"></span>
        {{ label }}
      </span>
      <span class="macro-bar__values num">
        <strong>{{ formatNumber(value) }}</strong> / {{ formatNumber(goal) }} {{ unit }}
      </span>
    </div>

    <div
      class="macro-bar__track"
      role="progressbar"
      :aria-label="label"
      :aria-valuenow="Math.round(percent)"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div class="macro-bar__fill" :style="{ width: `${percent}%`, backgroundColor: color }"></div>
    </div>

    <p class="macro-bar__note" :class="{ 'macro-bar__note--over': isOver }">
      <template v-if="isOver">{{ formatNumber(-remaining) }} {{ unit }} nad cieľ</template>
      <template v-else>zostáva {{ formatNumber(remaining) }} {{ unit }}</template>
    </p>
  </div>
</template>

<style scoped>
.macro-bar {
  display: grid;
  gap: var(--space-2);
}

.macro-bar__top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
}

.macro-bar__label {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
}

.macro-bar__dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
}

.macro-bar__values {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.macro-bar__values strong {
  font-size: var(--text-lg);
  color: var(--color-text);
}

.macro-bar__track {
  height: 8px;
  overflow: hidden;
  border-radius: var(--radius-full);
  background-color: var(--color-surface-3);
}

.macro-bar__fill {
  height: 100%;
  border-radius: inherit;
  transition: width 600ms var(--ease-out);
}

.macro-bar__note {
  font-size: var(--text-xs);
  color: var(--color-text-faint);
}

.macro-bar__note--over {
  color: var(--color-warning);
}
</style>
