<script setup>
// Progress – telesná hmotnosť, kalórie a bielkoviny v grafoch.
import { computed, ref } from 'vue'
import { ChartLine, Plus, Trash2 } from '@lucide/vue'
import { useProgressStore } from '@/stores/progress'
import { useNutritionStore } from '@/stores/nutrition'
import { useSettingsStore } from '@/stores/settings'
import { formatDateShort, formatDayMonth, formatNumber, parseISODate, todayISO, toISODate } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import ProgressChart from '@/components/ProgressChart.vue'
import EmptyState from '@/components/EmptyState.vue'
import FormInput from '@/components/FormInput.vue'
import BaseModal from '@/components/BaseModal.vue'

const progressStore = useProgressStore()
const nutritionStore = useNutritionStore()
const settingsStore = useSettingsStore()

// --- Hmotnosť ---
const weightGoal = computed(() => Number(settingsStore.profile.weightGoal) || null)

const weightPoints = computed(() =>
  progressStore.sortedWeights.map((entry) => ({ label: formatDayMonth(entry.date), value: entry.weight })),
)

const change = computed(() => progressStore.change30Days)
const changeText = computed(() => {
  if (change.value === null) return '–'
  return `${change.value > 0 ? '+' : ''}${formatNumber(change.value)}`
})

const toGoal = computed(() => {
  if (!weightGoal.value || !progressStore.latestWeight) return null
  return Math.abs(progressStore.latestWeight.weight - weightGoal.value)
})

// História od najnovšieho záznamu
const weightHistory = computed(() => [...progressStore.sortedWeights].reverse().slice(0, 10))

// --- Kalórie a bielkoviny za posledných 14 dní ---
// Súčty za každý z posledných 14 dní (od najstaršieho), z nich sa poskladajú oba grafy
const last14Days = computed(() => {
  const days = []
  for (let i = 13; i >= 0; i--) {
    const date = parseISODate(todayISO())
    date.setDate(date.getDate() - i)
    const iso = toISODate(date)
    days.push({ label: formatDayMonth(iso), totals: nutritionStore.getTotalsForDate(iso) })
  }
  return days
})

const caloriePoints = computed(() => last14Days.value.map((day) => ({ label: day.label, value: day.totals.kcal })))
const proteinPoints = computed(() => last14Days.value.map((day) => ({ label: day.label, value: day.totals.protein })))
const hasNutrition = computed(() => caloriePoints.value.some((point) => point.value > 0))

const calorieGoal = computed(() => Number(settingsStore.profile.calorieGoal) || null)
const proteinGoal = computed(() => Number(settingsStore.profile.proteinGoal) || null)

// --- Zápis hmotnosti ---
const isAddOpen = ref(false)
const form = ref({ date: todayISO(), weight: '' })
const weightError = ref('')

function openAdd() {
  form.value = { date: todayISO(), weight: progressStore.latestWeight?.weight ?? '' }
  weightError.value = ''
  isAddOpen.value = true
}

function saveWeight() {
  const weight = Number(form.value.weight)
  if (!(weight >= 20 && weight <= 400)) {
    weightError.value = 'Zadaj hmotnosť v kg (20 – 400).'
    return
  }
  progressStore.addWeight(form.value.date || todayISO(), weight)
  isAddOpen.value = false
}
</script>

<template>
  <section>
    <PageHeader eyebrow="Štatistiky" title="Progres" description="Vývoj telesnej hmotnosti, kalórií a bielkovín.">
      <template #actions>
        <button class="btn btn--primary" type="button" @click="openAdd"><Plus :size="18" /> Zapísať váhu</button>
      </template>
    </PageHeader>

    <div class="stats">
      <StatCard
        label="Aktuálna hmotnosť"
        :value="progressStore.latestWeight ? formatNumber(progressStore.latestWeight.weight) : '–'"
        unit="kg"
        :hint="progressStore.latestWeight ? formatDateShort(progressStore.latestWeight.date) : 'zatiaľ bez záznamu'"
      />
      <StatCard label="Zmena za 30 dní" :value="changeText" unit="kg" hint="od prvého záznamu v tomto období" />
      <StatCard
        label="Do cieľa"
        :value="toGoal === null ? '–' : formatNumber(toGoal)"
        unit="kg"
        :hint="weightGoal ? `cieľ ${formatNumber(weightGoal)} kg` : 'cieľ nastavíš v Nastaveniach'"
      />
    </div>

    <article class="card chart-card">
      <header class="chart-card__header">
        <h2 class="chart-card__title">Telesná hmotnosť</h2>
      </header>
      <ProgressChart v-if="weightPoints.length" :points="weightPoints" unit="kg" :goal="weightGoal" />
      <EmptyState
        v-else
        :icon="ChartLine"
        title="Zatiaľ žiadne váženie"
        description="Zapisuj si hmotnosť pravidelne, ideálne ráno nalačno. Graf ukáže trend."
      >
        <button class="btn btn--primary" type="button" @click="openAdd">Zapísať prvú váhu</button>
      </EmptyState>
    </article>

    <div class="charts">
      <article class="card chart-card">
        <header class="chart-card__header">
          <h2 class="chart-card__title">Kalórie</h2>
          <span class="eyebrow">posledných 14 dní</span>
        </header>
        <ProgressChart
          v-if="hasNutrition"
          :points="caloriePoints"
          unit="kcal"
          :goal="calorieGoal"
          color="var(--color-carbs)"
          :height="180"
        />
        <p v-else class="chart-card__empty">Graf sa zobrazí po prvom zapísanom jedle.</p>
      </article>

      <article class="card chart-card">
        <header class="chart-card__header">
          <h2 class="chart-card__title">Bielkoviny</h2>
          <span class="eyebrow">posledných 14 dní</span>
        </header>
        <ProgressChart
          v-if="hasNutrition"
          :points="proteinPoints"
          unit="g"
          :goal="proteinGoal"
          color="var(--color-protein)"
          :height="180"
        />
        <p v-else class="chart-card__empty">Graf sa zobrazí po prvom zapísanom jedle.</p>
      </article>
    </div>

    <article v-if="weightHistory.length" class="card history">
      <h2 class="chart-card__title">Záznamy hmotnosti</h2>
      <TransitionGroup name="list" tag="ul" class="history__list">
        <li v-for="entry in weightHistory" :key="entry.id" class="history__item">
          <span class="text-muted">{{ formatDateShort(entry.date) }}</span>
          <span class="num history__weight">{{ formatNumber(entry.weight) }} kg</span>
          <button
            class="history__remove"
            type="button"
            :aria-label="`Zmazať záznam ${formatDateShort(entry.date)}`"
            @click="progressStore.removeWeight(entry.id)"
          >
            <Trash2 :size="16" />
          </button>
        </li>
      </TransitionGroup>
    </article>

    <BaseModal v-model="isAddOpen" title="Zapísať váhu">
      <FormInput v-model="form.date" label="Dátum" type="date" :max="todayISO()" />
      <FormInput
        v-model="form.weight"
        label="Hmotnosť"
        type="number"
        unit="kg"
        min="20"
        max="400"
        step="0.1"
        placeholder="napr. 82.4"
        :error="weightError"
      />
      <p class="text-muted modal-hint">Ak už pre tento deň záznam existuje, prepíše sa.</p>
      <template #footer>
        <button class="btn btn--ghost" type="button" @click="isAddOpen = false">Zrušiť</button>
        <button class="btn btn--primary" type="button" @click="saveWeight">Uložiť</button>
      </template>
    </BaseModal>
  </section>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

/* Na mobile: nepárna posledná karta sa roztiahne na celý riadok */
.stats > :last-child:nth-child(odd) {
  grid-column: 1 / -1;
}

@media (min-width: 700px) {
  .stats {
    grid-template-columns: repeat(3, 1fr);
  }

  .stats > :last-child:nth-child(odd) {
    grid-column: auto;
  }
}

.chart-card {
  display: grid;
  gap: var(--space-4);
  margin-bottom: var(--space-4);
}

.chart-card .empty-state {
  border: none;
  padding: var(--space-5) 0;
}

.chart-card__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2);
}

.chart-card__title {
  font-size: var(--text-lg);
}

.chart-card__empty {
  padding: var(--space-6) 0;
  font-size: var(--text-sm);
  color: var(--color-text-faint);
  text-align: center;
}

.charts {
  display: grid;
  gap: 0 var(--space-4);
}

@media (min-width: 1000px) {
  .charts {
    grid-template-columns: 1fr 1fr;
  }
}

.history {
  display: grid;
  gap: var(--space-3);
}

.history__list {
  display: grid;
  padding: 0;
  list-style: none;
}

.history__item {
  display: grid;
  grid-template-columns: 1fr auto 32px;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) 0;
  border-top: 1px solid var(--color-border);
}

.history__weight {
  font-size: var(--text-lg);
  font-weight: 700;
}

.history__remove {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  background: none;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--color-text-faint);
  transition:
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.history__remove:hover {
  background-color: var(--color-danger-soft);
  color: var(--color-danger);
}

.modal-hint {
  font-size: var(--text-xs);
}

.list-enter-active,
.list-leave-active {
  transition: opacity var(--duration-base) var(--ease-out);
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
}
</style>
