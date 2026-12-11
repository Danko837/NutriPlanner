<script setup>
// BaseModal – modálne okno. Otvorenie riadi rodič cez v-model:
// <BaseModal v-model="isOpen" title="Pridať jedlo"> ...obsah... </BaseModal>
// Obsah ide do predvoleného slotu, tlačidlá do slotu "footer".
import { onMounted, onUnmounted, useId, watch } from 'vue'
import { X } from '@lucide/vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, required: true },
})

const emit = defineEmits(['update:modelValue'])

const titleId = useId()

function close() {
  emit('update:modelValue', false)
}

// Zatvorenie klávesou Escape
function onKeydown(event) {
  if (event.key === 'Escape' && props.modelValue) {
    close()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})

// Kým je okno otvorené, stránka pod ním sa neposúva
watch(
  () => props.modelValue,
  (isOpen) => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
  },
)
</script>

<template>
  <!-- Teleport presunie okno na koniec <body>, aby ho neorezal žiadny rodič -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="modal" @click.self="close">
        <div class="modal__panel" role="dialog" aria-modal="true" :aria-labelledby="titleId">
          <header class="modal__header">
            <h2 :id="titleId" class="modal__title">{{ title }}</h2>
            <button class="modal__close" type="button" aria-label="Zavrieť" @click="close">
              <X :size="20" />
            </button>
          </header>

          <div class="modal__body">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="modal__footer">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: var(--space-4);
  background-color: rgb(0 0 0 / 0.7);
  backdrop-filter: blur(4px);
}

.modal__panel {
  width: 100%;
  max-width: 480px;
  max-height: calc(100vh - 2rem);
  overflow-y: auto;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-5) var(--space-5) 0;
}

.modal__title {
  font-size: var(--text-xl);
}

.modal__close {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  background: none;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  transition: background-color var(--duration-fast) var(--ease-out);
}

.modal__close:hover {
  background-color: var(--color-surface-3);
  color: var(--color-text);
}

.modal__body {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
}

.modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-3);
  padding: 0 var(--space-5) var(--space-5);
}

/* Animácia: pozadie sa rozjasní, panel jemne vyskočí */
.modal-enter-active,
.modal-leave-active {
  transition: opacity var(--duration-base) var(--ease-out);
}

.modal-enter-active .modal__panel,
.modal-leave-active .modal__panel {
  transition: transform var(--duration-base) var(--ease-out);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal__panel,
.modal-leave-to .modal__panel {
  transform: translateY(12px) scale(0.98);
}
</style>
