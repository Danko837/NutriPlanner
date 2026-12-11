<script setup>
// Settings – profil a denné ciele. Hodnoty sú priamo v settings store,
// v-model ich mení a store ich automaticky uloží do localStorage.
import { ref } from 'vue'
import { Check } from '@lucide/vue'
import { useSettingsStore } from '@/stores/settings'
import { clearAllState } from '@/utils/storage'
import PageHeader from '@/components/PageHeader.vue'
import FormInput from '@/components/FormInput.vue'
import BaseModal from '@/components/BaseModal.vue'

const settingsStore = useSettingsStore()
const isResetOpen = ref(false)

function confirmReset() {
  clearAllState()
  // Znovu načítame aplikáciu, aby všetky stores začali s prázdnymi dátami
  window.location.reload()
}
</script>

<template>
  <section>
    <PageHeader eyebrow="Profil a ciele" title="Nastavenia" description="Tvoje meno a denné ciele.">
      <template #actions>
        <p class="saved"><Check :size="16" /> Ukladá sa automaticky</p>
      </template>
    </PageHeader>

    <div class="settings">
      <div class="card settings__card">
        <h2 class="settings__title">Profil</h2>
        <FormInput v-model="settingsStore.profile.name" label="Meno" placeholder="Ako ťa máme oslovovať?" />
        <FormInput
          v-model="settingsStore.profile.weightGoal"
          label="Cieľová hmotnosť"
          type="number"
          unit="kg"
          min="30"
          max="300"
          step="0.5"
          placeholder="napr. 80"
        />
      </div>

      <div class="card settings__card">
        <h2 class="settings__title">Denné ciele výživy</h2>
        <FormInput
          v-model="settingsStore.profile.calorieGoal"
          label="Kalórie"
          type="number"
          unit="kcal"
          min="0"
          step="50"
        />
        <div class="settings__macros">
          <FormInput v-model="settingsStore.profile.proteinGoal" label="Bielkoviny" type="number" unit="g" min="0" />
          <FormInput v-model="settingsStore.profile.carbsGoal" label="Sacharidy" type="number" unit="g" min="0" />
          <FormInput v-model="settingsStore.profile.fatGoal" label="Tuky" type="number" unit="g" min="0" />
        </div>
        <p class="settings__hint">
          Makrá spolu dávajú <span class="num">{{ settingsStore.macroCalories }}</span> kcal
          (bielkoviny a sacharidy 4 kcal/g, tuky 9 kcal/g).
        </p>
      </div>

      <div class="card settings__card settings__card--danger">
        <h2 class="settings__title">Dáta</h2>
        <p class="text-muted">
          Všetko sa ukladá iba v tomto prehliadači (localStorage). Vymazaním prídeš o jedlá,
          vlastné recepty, záznamy hmotnosti aj nastavenia.
        </p>
        <div>
          <button class="btn btn--danger" type="button" @click="isResetOpen = true">Vymazať všetky dáta</button>
        </div>
      </div>
    </div>

    <BaseModal v-model="isResetOpen" title="Vymazať všetky dáta?">
      <p class="text-muted">Táto akcia sa nedá vrátiť späť.</p>
      <template #footer>
        <button class="btn btn--ghost" type="button" @click="isResetOpen = false">Zrušiť</button>
        <button class="btn btn--danger" type="button" @click="confirmReset">Vymazať</button>
      </template>
    </BaseModal>
  </section>
</template>

<style scoped>
.settings {
  display: grid;
  gap: var(--space-4);
  max-width: 640px;
}

.settings__card {
  display: grid;
  gap: var(--space-4);
}

.settings__card--danger {
  border-color: var(--color-danger-soft);
}

.settings__title {
  font-size: var(--text-lg);
}

.settings__macros {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-3);
}

.settings__hint {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.saved {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.saved svg {
  color: var(--color-accent);
}
</style>
