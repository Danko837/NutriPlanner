<script setup>
import { useId } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  label: { type: String, required: true },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  unit: { type: String, default: '' },
  min: { type: [Number, String], default: undefined },
  max: { type: [Number, String], default: undefined },
  step: { type: [Number, String], default: undefined },
  required: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

const id = useId()

function onInput(event) {
  const value = event.target.value
  if (props.type === 'number' && value !== '') {
    emit('update:modelValue', Number(value))
  } else {
    emit('update:modelValue', value)
  }
}
</script>

<template>
  <div class="form-input" :class="{ 'form-input--error': error }">
    <label class="label" :for="id">{{ label }}</label>

    <div class="form-input__wrap">
      <input
        :id="id"
        class="field"
        :class="{ 'form-input__field--unit': unit }"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :min="min"
        :max="max"
        :step="step"
        :required="required"
        :aria-invalid="error ? 'true' : undefined"
        @input="onInput"
      />
      <span v-if="unit" class="form-input__unit">{{ unit }}</span>
    </div>

    <p v-if="error" class="form-input__error">{{ error }}</p>
  </div>
</template>

<style scoped>
.form-input__wrap {
  position: relative;
}

.form-input__field--unit {
  padding-right: 3rem;
}

.form-input__unit {
  position: absolute;
  top: 50%;
  right: var(--space-3);
  transform: translateY(-50%);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  pointer-events: none;
}

.form-input--error .field {
  border-color: var(--color-danger);
}

.form-input__error {
  margin-top: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-danger);
}
</style>
