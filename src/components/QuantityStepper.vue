<script setup>
// QuantityStepper – výber množstva tlačidlami − a + (napr. počet porcií).
// Podporuje v-model: <QuantityStepper v-model="servings" label="Porcie" :step="0.5" />
import { formatNumber } from '@/utils/format'

const props = defineProps({
  modelValue: { type: Number, required: true },
  label: { type: String, required: true },
  min: { type: Number, default: 0.5 },
  max: { type: Number, default: 10 },
  step: { type: Number, default: 0.5 },
  unit: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

function change(direction) {
  const next = props.modelValue + direction * props.step
  // Hodnota ostane v rozsahu min–max; zaokrúhlenie odstráni chyby typu 0.1 + 0.2
  const clamped = Math.min(props.max, Math.max(props.min, next))
  emit('update:modelValue', Math.round(clamped * 100) / 100)
}
</script>

<template>
  <div class="stepper">
    <span class="label">{{ label }}</span>
    <div class="stepper__controls">
      <button
        class="stepper__btn"
        type="button"
        :aria-label="`Znížiť: ${label}`"
        :disabled="modelValue <= min"
        @click="change(-1)"
      >
        −
      </button>
      <output class="stepper__value num" aria-live="polite">
        {{ formatNumber(modelValue) }}<span v-if="unit"> {{ unit }}</span>
      </output>
      <button
        class="stepper__btn"
        type="button"
        :aria-label="`Zvýšiť: ${label}`"
        :disabled="modelValue >= max"
        @click="change(1)"
      >
        +
      </button>
    </div>
  </div>
</template>

<style scoped>
.stepper__controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 42px;
  padding: 3px;
  background-color: var(--color-surface-2);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
}

.stepper__btn {
  width: 36px;
  height: 100%;
  background: none;
  border: none;
  border-radius: var(--radius-sm);
  font-size: var(--text-xl);
  line-height: 1;
  color: var(--color-text);
  transition: background-color var(--duration-fast) var(--ease-out);
}

.stepper__btn:hover {
  background-color: var(--color-surface-3);
}

.stepper__btn:disabled {
  opacity: 0.3;
  pointer-events: none;
}

.stepper__value {
  font-size: var(--text-xl);
  font-weight: 700;
}

.stepper__value span {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text-muted);
}
</style>
