<script setup>
// Dashboard – prehľad dát zo všetkých stores na jednom mieste.
import { computed } from 'vue'
import { Dumbbell, Plus, Utensils } from '@lucide/vue'
import { useSettingsStore } from '@/stores/settings'
import { useWorkoutsStore } from '@/stores/workouts'
import { useExercisesStore } from '@/stores/exercises'
import { useNutritionStore } from '@/stores/nutrition'
import { useProgressStore } from '@/stores/progress'
import { formatDateShort, formatDayMonth, formatNumber, parseISODate, todayISO, toISODate } from '@/utils/format'
import { workoutVolume } from '@/utils/workout'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import WorkoutCard from '@/components/WorkoutCard.vue'
import MacroBar from '@/components/MacroBar.vue'
import ProgressChart from '@/components/ProgressChart.vue'
import EmptyState from '@/components/EmptyState.vue'

const settingsStore = useSettingsStore()
const workoutsStore = useWorkoutsStore()
const exercisesStore = useExercisesStore()
const nutritionStore = useNutritionStore()
const progressStore = useProgressStore()

// Dnešný dátum po slovensky, napr. "utorok 8. decembra"
const today = new Date().toLocaleDateString('sk-SK', { weekday: 'long', day: 'numeric', month: 'long' })

// Pozdrav podľa času dňa a mena z nastavení
const greeting = computed(() => {
  const hour = new Date().getHours()
  const text = hour < 10 ? 'Dobré ráno' : hour < 18 ? 'Dobrý deň' : 'Dobrý večer'
  return settingsStore.displayName ? `${text}, ${settingsStore.displayName}` : text
})

// --- Tréning ---
// Porovnanie objemu s minulým týždňom v percentách. Férovo porovnávame rovnaké dni:
// tento týždeň od pondelka po dnes vs. minulý týždeň od pondelka po rovnaký deň.
const volumeTrend = computed(() => {
  const [lastWeek] = workoutsStore.getWeeklyVolume(2)
  const sameDayLastWeek = parseISODate(todayISO())
  sameDayLastWeek.setDate(sameDayLastWeek.getDate() - 7)
  const endISO = toISODate(sameDayLastWeek)

  const lastWeekSoFar = workoutsStore.workouts
    .filter((workout) => workout.date >= lastWeek.weekStart && workout.date <= endISO)
    .reduce((sum, workout) => sum + workoutVolume(workout), 0)

  if (!lastWeekSoFar) return null
  return Math.round(((workoutsStore.thisWeekVolume - lastWeekSoFar) / lastWeekSoFar) * 100)
})

const recentWorkouts = computed(() => workoutsStore.sortedWorkouts.slice(0, 3))

function exerciseNames(workout) {
  return workout.exercises.map((item) => exercisesStore.getExercise(item.exerciseId)?.name ?? 'Zmazaný cvik')
}

// --- Výživa dnes ---
const todayTotals = computed(() => nutritionStore.getTotalsForDate(todayISO()))
const goals = computed(() => ({
  kcal: Number(settingsStore.profile.calorieGoal) || 0,
  protein: Number(settingsStore.profile.proteinGoal) || 0,
  carbs: Number(settingsStore.profile.carbsGoal) || 0,
  fat: Number(settingsStore.profile.fatGoal) || 0,
}))

// --- Hmotnosť ---
const weightPoints = computed(() =>
  progressStore.sortedWeights.slice(-30).map((entry) => ({ label: formatDayMonth(entry.date), value: entry.weight })),
)

const weightHint = computed(() => {
  const change = progressStore.change30Days
  if (change === null) return progressStore.latestWeight ? formatDateShort(progressStore.latestWeight.date) : 'zatiaľ bez záznamu'
  return `${change > 0 ? '+' : ''}${formatNumber(change)} kg za 30 dní`
})
</script>

<template>
  <section>
    <PageHeader :eyebrow="today" :title="greeting" description="Tvoj tréning, výživa a progres na jednom mieste.">
      <template #actions>
        <RouterLink :to="{ name: 'nutrition' }" class="btn btn--ghost"><Utensils :size="16" /> Pridať jedlo</RouterLink>
        <RouterLink :to="{ name: 'workout-new' }" class="btn btn--primary"><Plus :size="18" /> Nový tréning</RouterLink>
      </template>
    </PageHeader>

    <div class="stats">
      <StatCard label="Tréningy" :value="workoutsStore.thisWeekWorkouts.length" hint="tento týždeň" />
      <StatCard
        label="Objem"
        :value="formatNumber(workoutsStore.thisWeekVolume)"
        unit="kg"
        :trend="volumeTrend"
        hint="oproti minulému týždňu"
      />
      <StatCard
        label="Kalórie dnes"
        :value="formatNumber(todayTotals.kcal, 0)"
        unit="kcal"
        :hint="`cieľ ${formatNumber(goals.kcal, 0)} kcal`"
      />
      <StatCard
        label="Hmotnosť"
        :value="progressStore.latestWeight ? formatNumber(progressStore.latestWeight.weight) : '–'"
        unit="kg"
        :hint="weightHint"
      />
    </div>

    <div class="grid">
      <div class="grid__main">
        <header class="section-header">
          <h2 class="section-title">Posledné tréningy</h2>
          <RouterLink v-if="recentWorkouts.length" :to="{ name: 'workouts' }" class="section-link">Všetky</RouterLink>
        </header>

        <div v-if="recentWorkouts.length" class="workouts">
          <WorkoutCard
            v-for="workout in recentWorkouts"
            :key="workout.id"
            :workout="workout"
            :exercise-names="exerciseNames(workout)"
          />
        </div>

        <EmptyState
          v-else
          :icon="Dumbbell"
          title="Začni prvým tréningom"
          description="Zapíš si cviky, série a váhy. Dashboard ti potom ukáže objem, rekordy a progres."
        >
          <RouterLink :to="{ name: 'workout-new' }" class="btn btn--primary">Zapísať tréning</RouterLink>
          <RouterLink :to="{ name: 'exercises' }" class="btn btn--ghost">Knižnica cvikov</RouterLink>
        </EmptyState>
      </div>

      <aside class="grid__side">
        <article class="card panel">
          <header class="section-header">
            <h2 class="section-title">Výživa dnes</h2>
            <RouterLink :to="{ name: 'nutrition' }" class="section-link">Denník</RouterLink>
          </header>
          <MacroBar label="Kalórie" :value="todayTotals.kcal" :goal="goals.kcal" unit="kcal" />
          <MacroBar label="Bielkoviny" :value="todayTotals.protein" :goal="goals.protein" color="var(--color-protein)" />
          <MacroBar label="Sacharidy" :value="todayTotals.carbs" :goal="goals.carbs" color="var(--color-carbs)" />
          <MacroBar label="Tuky" :value="todayTotals.fat" :goal="goals.fat" color="var(--color-fat)" />
        </article>

        <article class="card panel">
          <header class="section-header">
            <h2 class="section-title">Hmotnosť</h2>
            <RouterLink :to="{ name: 'progress' }" class="section-link">Progres</RouterLink>
          </header>
          <ProgressChart v-if="weightPoints.length" :points="weightPoints" unit="kg" :height="150" />
          <p v-else class="panel__empty">
            Zatiaľ bez váženia.
            <RouterLink :to="{ name: 'progress' }">Zapísať váhu</RouterLink>
          </p>
        </article>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
  margin-bottom: var(--space-6);
}

@media (min-width: 1100px) {
  .stats {
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-4);
  }
}

.grid {
  display: grid;
  gap: var(--space-6);
  align-items: start;
}

@media (min-width: 1100px) {
  .grid {
    grid-template-columns: 1fr 380px;
  }
}

.grid__side {
  display: grid;
  gap: var(--space-4);
}

.section-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-3);
}

.section-title {
  font-size: var(--text-lg);
}

.section-link {
  font-size: var(--text-sm);
}

.workouts {
  display: grid;
  gap: var(--space-3);
}

.panel {
  display: grid;
  gap: var(--space-4);
}

.panel .section-header {
  margin-bottom: 0;
}

.panel__empty {
  padding: var(--space-4) 0;
  font-size: var(--text-sm);
  color: var(--color-text-faint);
}
</style>
