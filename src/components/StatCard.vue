<script setup>
import { computed } from 'vue'
import { TrendingDown, TrendingUp } from '@lucide/vue'

const props = defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  unit: { type: String, default: '' },
  hint: { type: String, default: '' },
  trend: { type: Number, default: null },
})

const hasTrend = computed(() => props.trend !== null && props.trend !== 0)
const isPositive = computed(() => props.trend > 0)
</script>

<template>
  <article class="stat-card card">
    <p class="eyebrow">{{ label }}</p>

    <p class="stat-card__value">
      <span class="num">{{ value }}</span>
      <span v-if="unit" class="stat-card__unit">{{ unit }}</span>
    </p>

    <p v-if="hint || hasTrend" class="stat-card__footer">
      <span
        v-if="hasTrend"
        class="stat-card__trend"
        :class="isPositive ? 'stat-card__trend--up' : 'stat-card__trend--down'"
      >
        <component :is="isPositive ? TrendingUp : TrendingDown" :size="14" />
        {{ isPositive ? '+' : '' }}{{ trend }} %
      </span>
      <span v-if="hint" class="text-muted">{{ hint }}</span>
    </p>
  </article>
</template>

<style scoped>
.stat-card {
  display: grid;
  gap: var(--space-2);
  align-content: start;
  transition: border-color var(--duration-fast) var(--ease-out);
}

.stat-card:hover {
  border-color: var(--color-border-strong);
}

.stat-card__value {
  display: flex;
  align-items: baseline;
  gap: var(--space-1);
  font-size: var(--text-3xl);
  font-weight: 700;
  line-height: 1;
}

.stat-card__unit {
  font-size: var(--text-base);
  font-weight: 500;
  color: var(--color-text-muted);
}

.stat-card__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
}

.stat-card__trend {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px 6px;
  border-radius: var(--radius-full);
  font-weight: 600;
}

.stat-card__trend--up {
  background-color: var(--color-accent-soft);
  color: var(--color-accent);
}

.stat-card__trend--down {
  background-color: var(--color-danger-soft);
  color: var(--color-danger);
}
</style>
