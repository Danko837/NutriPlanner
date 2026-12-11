<script setup>
// ChipGroup – rad "čipov" na výber jednej možnosti (napr. filter kategórií).
// Podporuje v-model: <ChipGroup v-model="category" :options="['Všetky', 'Obed']" label="Kategória" />
defineProps({
  modelValue: { type: String, required: true },
  options: { type: Array, required: true }, // zoznam textov
  label: { type: String, required: true }, // popis skupiny pre čítačky obrazovky
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="chips" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="option"
      type="button"
      class="chip"
      :class="{ 'chip--active': modelValue === option }"
      :aria-pressed="modelValue === option"
      @click="emit('update:modelValue', option)"
    >
      {{ option }}
    </button>
  </div>
</template>

<style scoped>
.chips {
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
  padding-bottom: var(--space-1);
  scrollbar-width: none;
}

.chip {
  flex-shrink: 0;
  height: 34px;
  padding: 0 var(--space-4);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  transition:
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.chip:hover {
  color: var(--color-text);
}

.chip--active,
.chip--active:hover {
  background-color: var(--color-accent);
  border-color: var(--color-accent);
  color: var(--color-on-accent);
}
</style>
