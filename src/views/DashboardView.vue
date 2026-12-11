<script setup>
// Dashboard – prehľad dát zo všetkých stores na jednom mieste.
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ChefHat, Plus, Utensils } from '@lucide/vue'
import { useSettingsStore } from '@/stores/settings'
import { MEALS, useNutritionStore } from '@/stores/nutrition'
import { useRecipesStore } from '@/stores/recipes'
import { useProgressStore } from '@/stores/progress'
import { formatDateShort, formatDayMonth, formatNumber, parseISODate, todayISO, toISODate } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import MacroBar from '@/components/MacroBar.vue'
import RecipeCard from '@/components/RecipeCard.vue'
import ProgressChart from '@/components/ProgressChart.vue'
import EmptyState from '@/components/EmptyState.vue'

const router = useRouter()
const settingsStore = useSettingsStore()
const nutritionStore = useNutritionStore()
const recipesStore = useRecipesStore()
const progressStore = useProgressStore()

// Dnešný dátum po slovensky, napr. "piatok 11. decembra"
const today = new Date().toLocaleDateString('sk-SK', { weekday: 'long', day: 'numeric', month: 'long' })

// Pozdrav podľa času dňa a mena z nastavení
const greeting = computed(() => {
  const hour = new Date().getHours()
  const text = hour < 10 ? 'Dobré ráno' : hour < 18 ? 'Dobrý deň' : 'Dobrý večer'
  return settingsStore.displayName ? `${text}, ${settingsStore.displayName}` : text
})

// --- Výživa dnes ---
const todayTotals = computed(() => nutritionStore.getTotalsForDate(todayISO()))
const todayEntries = computed(() => nutritionStore.getEntriesForDate(todayISO()))

const goals = computed(() => ({
  kcal: Number(settingsStore.profile.calorieGoal) || 0,
  protein: Number(settingsStore.profile.proteinGoal) || 0,
  carbs: Number(settingsStore.profile.carbsGoal) || 0,
  fat: Number(settingsStore.profile.fatGoal) || 0,
}))

const remainingKcal = computed(() => goals.value.kcal - todayTotals.value.kcal)

const kcalHint = computed(() =>
  remainingKcal.value >= 0
    ? `zostáva ${formatNumber(remainingKcal.value, 0)} kcal`
    : `${formatNumber(-remainingKcal.value, 0)} kcal nad cieľ`,
)

function mealLabel(mealId) {
  return MEALS.find((meal) => meal.id === mealId)?.label ?? ''
}

// Priemer kalórií za posledných 7 ukončených dní (bez dneška, ktorý ešte nie je kompletný).
// Počítajú sa iba dni, v ktorých je niečo zapísané.
const weekAverage = computed(() => {
  const totals = []
  for (let i = 1; i <= 7; i++) {
    const date = parseISODate(todayISO())
    date.setDate(date.getDate() - i)
    const kcal = nutritionStore.getTotalsForDate(toISODate(date)).kcal
    if (kcal > 0) totals.push(kcal)
  }
  if (totals.length === 0) return null
  return { kcal: Math.round(totals.reduce((sum, kcal) => sum + kcal, 0) / totals.length), days: totals.length }
})

// --- Odporúčané recepty: zmestia sa do zvyšku denného cieľa, najviac bielkovín ---
const suggestedRecipes = computed(() =>
  recipesStore.recipes
    .filter((recipe) => recipe.kcal <= remainingKcal.value)
    .sort((a, b) => b.protein - a.protein)
    .slice(0, 3),
)

function openRecipe(id) {
  router.push({ name: 'recipe-detail', params: { slug: id } })
}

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
    <PageHeader :eyebrow="today" :title="greeting" description="Tvoja výživa, recepty a progres na jednom mieste.">
      <template #actions>
        <RouterLink :to="{ name: 'recipes' }" class="btn btn--ghost"><ChefHat :size="16" /> Recepty</RouterLink>
        <RouterLink :to="{ name: 'nutrition' }" class="btn btn--primary"><Plus :size="18" /> Pridať jedlo</RouterLink>
      </template>
    </PageHeader>

    <div class="stats">
      <StatCard label="Kalórie dnes" :value="formatNumber(todayTotals.kcal, 0)" unit="kcal" :hint="kcalHint" />
      <StatCard
        label="Bielkoviny dnes"
        :value="formatNumber(todayTotals.protein)"
        unit="g"
        :hint="`cieľ ${formatNumber(goals.protein)} g`"
      />
      <StatCard
        label="Priemer 7 dní"
        :value="weekAverage ? formatNumber(weekAverage.kcal, 0) : '–'"
        unit="kcal"
        :hint="weekAverage ? `z ${weekAverage.days} dní so zápisom` : 'zatiaľ bez záznamov'"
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
        <section>
          <header class="section-header">
            <h2 class="section-title">Dnešné jedlá</h2>
            <RouterLink v-if="todayEntries.length" :to="{ name: 'nutrition' }" class="section-link">Denník</RouterLink>
          </header>

          <ul v-if="todayEntries.length" class="card meals">
            <li v-for="entry in todayEntries" :key="entry.id" class="meals__item">
              <span class="eyebrow">{{ mealLabel(entry.meal) }}</span>
              <span class="meals__name">{{ entry.name }}</span>
              <span class="num meals__kcal">{{ formatNumber(entry.kcal, 0) }} kcal</span>
            </li>
          </ul>

          <EmptyState
            v-else
            :icon="Utensils"
            title="Dnes zatiaľ nič"
            description="Zapíš prvé jedlo alebo vyber recept – kalórie a makrá sa dopočítajú samé."
          >
            <RouterLink :to="{ name: 'nutrition' }" class="btn btn--primary">Pridať jedlo</RouterLink>
            <RouterLink :to="{ name: 'recipes' }" class="btn btn--ghost">Vybrať recept</RouterLink>
          </EmptyState>
        </section>

        <section>
          <header class="section-header">
            <h2 class="section-title">Zmestí sa do dnešného cieľa</h2>
            <span v-if="remainingKcal > 0" class="eyebrow">zostáva {{ formatNumber(remainingKcal, 0) }} kcal</span>
          </header>

          <div v-if="suggestedRecipes.length" class="recipes">
            <RecipeCard
              v-for="recipe in suggestedRecipes"
              :key="recipe.id"
              :recipe="recipe"
              :is-favorite="recipesStore.isFavorite(recipe.id)"
              @select="openRecipe"
              @toggle-favorite="recipesStore.toggleFavorite"
            />
          </div>
          <p v-else class="card empty-note">
            Dnešný kalorický cieľ je splnený. Ďalšie jedlá nájdeš v
            <RouterLink :to="{ name: 'recipes' }">receptoch</RouterLink>.
          </p>
        </section>
      </div>

      <aside class="grid__side">
        <article class="card panel">
          <header class="section-header">
            <h2 class="section-title">Výživa dnes</h2>
            <RouterLink :to="{ name: 'settings' }" class="section-link">Ciele</RouterLink>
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
    grid-template-columns: minmax(0, 1fr) 360px;
  }
}

.grid__main {
  display: grid;
  gap: var(--space-6);
  min-width: 0;
}

.grid__side {
  display: grid;
  gap: var(--space-4);
}

.section-header {
  display: flex;
  flex-wrap: wrap;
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

.meals {
  display: grid;
  padding: var(--space-2) var(--space-5);
  list-style: none;
}

.meals__item {
  display: grid;
  grid-template-columns: 80px minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
}

.meals__item + .meals__item {
  border-top: 1px solid var(--color-border);
}

.meals__name {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.meals__kcal {
  font-weight: 700;
}

.recipes {
  display: grid;
  gap: var(--space-3);
}

@media (min-width: 700px) {
  .recipes {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.empty-note {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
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
