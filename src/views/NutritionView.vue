<script setup>
// Nutrition – kalorický denník: jedlá podľa dňa, súčet kalórií a makier voči cieľu.
import { computed, ref } from 'vue'
import { ChevronLeft, ChevronRight, Plus, Trash2 } from '@lucide/vue'
import { MEALS, useNutritionStore } from '@/stores/nutrition'
import { useSettingsStore } from '@/stores/settings'
import { formatDateLong, formatNumber, parseISODate, todayISO, toISODate } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import MacroBar from '@/components/MacroBar.vue'
import FormInput from '@/components/FormInput.vue'
import BaseModal from '@/components/BaseModal.vue'

const nutritionStore = useNutritionStore()
const settingsStore = useSettingsStore()

// --- Vybraný deň ---
const selectedDate = ref(todayISO())
const isToday = computed(() => selectedDate.value === todayISO())

function shiftDay(days) {
  const date = parseISODate(selectedDate.value)
  date.setDate(date.getDate() + days)
  selectedDate.value = toISODate(date)
}

// Dnes / Včera / Zajtra, inak celý dátum. Budúce dni sú povolené – jedlá sa dajú plánovať dopredu.
const dayLabel = computed(() => {
  const today = parseISODate(todayISO())
  const diff = Math.round((parseISODate(selectedDate.value) - today) / 86400000)
  if (diff === 0) return 'Dnes'
  if (diff === -1) return 'Včera'
  if (diff === 1) return 'Zajtra'
  return formatDateLong(selectedDate.value)
})

// --- Dáta dňa ---
const totals = computed(() => nutritionStore.getTotalsForDate(selectedDate.value))
const entries = computed(() => nutritionStore.getEntriesForDate(selectedDate.value))

// Ciele z nastavení (prázdne pole = 0)
const goals = computed(() => {
  const profile = settingsStore.profile
  return {
    kcal: Number(profile.calorieGoal) || 0,
    protein: Number(profile.proteinGoal) || 0,
    carbs: Number(profile.carbsGoal) || 0,
    fat: Number(profile.fatGoal) || 0,
  }
})

// Jedlá rozdelené podľa časti dňa: { breakfast: [...], lunch: [...], ... }
const entriesByMeal = computed(() =>
  Object.fromEntries(MEALS.map((meal) => [meal.id, entries.value.filter((entry) => entry.meal === meal.id)])),
)

function mealCalories(mealId) {
  return entriesByMeal.value[mealId].reduce((sum, entry) => sum + entry.kcal, 0)
}

// --- Pridanie jedla ---
const isAddOpen = ref(false)
const form = ref(emptyForm('breakfast'))
const errors = ref({})

function emptyForm(meal) {
  return { meal, name: '', kcal: '', protein: '', carbs: '', fat: '' }
}

function openAdd(mealId) {
  form.value = emptyForm(mealId)
  errors.value = {}
  isAddOpen.value = true
}

// Posledné jedlá (bez duplicít) na rýchle opätovné pridanie
const recentFoods = computed(() => {
  const seen = new Set()
  const result = []
  for (const entry of [...nutritionStore.entries].reverse()) {
    const key = entry.name.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      result.push(entry)
    }
    if (result.length === 6) break
  }
  return result
})

function fillFromRecent(entry) {
  form.value = { ...form.value, name: entry.name, kcal: entry.kcal, protein: entry.protein, carbs: entry.carbs, fat: entry.fat }
  errors.value = {}
}

// Kalórie dopočítané z makier (4 / 4 / 9 kcal na gram)
const caloriesFromMacros = computed(() =>
  Math.round(Number(form.value.protein || 0) * 4 + Number(form.value.carbs || 0) * 4 + Number(form.value.fat || 0) * 9),
)

function saveFood() {
  errors.value = {}
  if (form.value.name.trim().length < 2) errors.value.name = 'Zadaj názov jedla.'
  if (!(Number(form.value.kcal) > 0)) errors.value.kcal = 'Zadaj kalórie (viac ako 0).'
  if (Object.keys(errors.value).length) return

  nutritionStore.addEntry({ ...form.value, date: selectedDate.value })
  isAddOpen.value = false
}
</script>

<template>
  <section>
    <PageHeader eyebrow="Kalorický denník" title="Výživa" description="Kalórie, bielkoviny, sacharidy a tuky za každý deň.">
      <template #actions>
        <button class="btn btn--primary" type="button" @click="openAdd('breakfast')">
          <Plus :size="18" /> Pridať jedlo
        </button>
      </template>
    </PageHeader>

    <div class="day-row">
      <div class="day-nav">
        <button class="day-nav__btn" type="button" aria-label="Predchádzajúci deň" @click="shiftDay(-1)">
          <ChevronLeft :size="20" />
        </button>
        <p class="day-nav__label">{{ dayLabel }}</p>
        <button class="day-nav__btn" type="button" aria-label="Nasledujúci deň" @click="shiftDay(1)">
          <ChevronRight :size="20" />
        </button>
      </div>
      <button v-if="!isToday" class="btn btn--ghost" type="button" @click="selectedDate = todayISO()">Späť na dnes</button>
    </div>

    <div class="layout">
      <aside class="card summary">
        <div class="summary__kcal">
          <p class="eyebrow">Prijaté kalórie</p>
          <p class="summary__value num">
            {{ formatNumber(totals.kcal, 0) }}<span> / {{ formatNumber(goals.kcal, 0) }} kcal</span>
          </p>
        </div>
        <MacroBar label="Kalórie" :value="totals.kcal" :goal="goals.kcal" unit="kcal" />
        <MacroBar label="Bielkoviny" :value="totals.protein" :goal="goals.protein" color="var(--color-protein)" />
        <MacroBar label="Sacharidy" :value="totals.carbs" :goal="goals.carbs" color="var(--color-carbs)" />
        <MacroBar label="Tuky" :value="totals.fat" :goal="goals.fat" color="var(--color-fat)" />
        <RouterLink :to="{ name: 'settings' }" class="summary__link">Upraviť ciele</RouterLink>
      </aside>

      <div class="meals">
        <article v-for="meal in MEALS" :key="meal.id" class="card meal">
          <header class="meal__header">
            <h2 class="meal__title">{{ meal.label }}</h2>
            <span class="meal__kcal num">{{ formatNumber(mealCalories(meal.id), 0) }} kcal</span>
            <button class="meal__add" type="button" :aria-label="`Pridať jedlo: ${meal.label}`" @click="openAdd(meal.id)">
              <Plus :size="18" />
            </button>
          </header>

          <TransitionGroup v-if="entriesByMeal[meal.id].length" name="list" tag="ul" class="meal__list">
            <li v-for="entry in entriesByMeal[meal.id]" :key="entry.id" class="food">
              <div class="food__text">
                <p class="food__name">{{ entry.name }}</p>
                <p class="food__macros">
                  <span class="dot dot--protein"></span>B {{ formatNumber(entry.protein) }} g
                  <span class="dot dot--carbs"></span>S {{ formatNumber(entry.carbs) }} g
                  <span class="dot dot--fat"></span>T {{ formatNumber(entry.fat) }} g
                </p>
              </div>
              <span class="food__kcal num">{{ formatNumber(entry.kcal, 0) }}</span>
              <button
                class="food__remove"
                type="button"
                :aria-label="`Odstrániť ${entry.name}`"
                @click="nutritionStore.removeEntry(entry.id)"
              >
                <Trash2 :size="16" />
              </button>
            </li>
          </TransitionGroup>
          <p v-else class="meal__empty">Zatiaľ nič</p>
        </article>
      </div>
    </div>

    <BaseModal v-model="isAddOpen" title="Pridať jedlo">
      <div v-if="recentFoods.length" class="recent">
        <p class="label">Nedávne</p>
        <div class="recent__list">
          <button
            v-for="food in recentFoods"
            :key="food.id"
            class="recent__item"
            type="button"
            @click="fillFromRecent(food)"
          >
            {{ food.name }} <span class="num">{{ food.kcal }}</span>
          </button>
        </div>
      </div>

      <div>
        <label class="label" for="food-meal">Jedlo dňa</label>
        <select id="food-meal" v-model="form.meal" class="field">
          <option v-for="meal in MEALS" :key="meal.id" :value="meal.id">{{ meal.label }}</option>
        </select>
      </div>

      <FormInput v-model="form.name" label="Názov" placeholder="napr. Ovsená kaša s banánom" :error="errors.name" />

      <div class="macros-grid">
        <FormInput v-model="form.protein" label="Bielkoviny" type="number" unit="g" min="0" step="0.1" />
        <FormInput v-model="form.carbs" label="Sacharidy" type="number" unit="g" min="0" step="0.1" />
        <FormInput v-model="form.fat" label="Tuky" type="number" unit="g" min="0" step="0.1" />
      </div>

      <div class="kcal-row">
        <FormInput v-model="form.kcal" label="Kalórie" type="number" unit="kcal" min="0" :error="errors.kcal" />
        <button
          class="btn btn--ghost"
          type="button"
          :disabled="caloriesFromMacros === 0"
          @click="form.kcal = caloriesFromMacros"
        >
          Z makier: {{ caloriesFromMacros }}
        </button>
      </div>

      <template #footer>
        <button class="btn btn--ghost" type="button" @click="isAddOpen = false">Zrušiť</button>
        <button class="btn btn--primary" type="button" @click="saveFood">Pridať</button>
      </template>
    </BaseModal>
  </section>
</template>

<style scoped>
.day-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
}

.day-nav {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  max-width: 420px;
  padding: var(--space-2);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
}

.day-nav__label {
  font-weight: 600;
  text-align: center;
}

.day-nav__label::first-letter {
  text-transform: uppercase;
}

.day-nav__btn {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  background: none;
  border: none;
  border-radius: var(--radius-full);
  color: var(--color-text-muted);
  transition: background-color var(--duration-fast) var(--ease-out);
}

.day-nav__btn:hover {
  background-color: var(--color-surface-3);
  color: var(--color-text);
}

.day-nav__btn:disabled {
  opacity: 0.3;
  pointer-events: none;
}

.layout {
  display: grid;
  /* minmax(0, 1fr): dlhý názov jedla nesmie roztiahnuť stĺpec (a celú stránku) */
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  align-items: start;
}

@media (min-width: 1000px) {
  .layout {
    grid-template-columns: 340px minmax(0, 1fr);
  }

  .summary {
    position: sticky;
    top: var(--space-6);
  }
}

.summary {
  display: grid;
  gap: var(--space-5);
}

.summary__value {
  font-size: var(--text-3xl);
  font-weight: 700;
  line-height: 1.1;
}

.summary__value span {
  font-size: var(--text-base);
  font-weight: 500;
  color: var(--color-text-muted);
}

.summary__link {
  font-size: var(--text-sm);
}

.meals {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
}

.meal {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
}

.meal__header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.meal__title {
  flex: 1;
  font-size: var(--text-lg);
}

.meal__kcal {
  color: var(--color-text-muted);
}

.meal__add {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  background-color: var(--color-surface-2);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  color: var(--color-text);
  transition:
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.meal__add:hover {
  background-color: var(--color-accent);
  border-color: var(--color-accent);
  color: var(--color-on-accent);
}

.meal__empty {
  font-size: var(--text-sm);
  color: var(--color-text-faint);
}

.meal__list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  padding: 0;
  list-style: none;
}

.food {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-top: 1px solid var(--color-border);
}

.food__text {
  flex: 1;
  min-width: 0;
}

.food__name {
  overflow: hidden;
  font-weight: 500;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.food__macros {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 var(--space-2);
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  margin-right: -4px;
  border-radius: var(--radius-full);
}

.dot--protein {
  background-color: var(--color-protein);
}

.dot--carbs {
  background-color: var(--color-carbs);
}

.dot--fat {
  background-color: var(--color-fat);
}

.food__kcal {
  font-size: var(--text-lg);
  font-weight: 700;
}

.food__remove {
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

.food__remove:hover {
  background-color: var(--color-danger-soft);
  color: var(--color-danger);
}

.recent__list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.recent__item {
  display: inline-flex;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  background-color: var(--color-surface-2);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  transition: border-color var(--duration-fast) var(--ease-out);
}

.recent__item:hover {
  border-color: var(--color-accent);
}

.recent__item span {
  color: var(--color-text-muted);
}

.macros-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-3);
}

.kcal-row {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: start;
  gap: var(--space-3);
}

/* Tlačidlo zarovnané s poľom (pod labelom), aj keď sa pod poľom zobrazí chyba */
.kcal-row .btn {
  height: 42px;
  margin-top: 22px;
}

.list-enter-active,
.list-leave-active {
  transition:
    opacity var(--duration-base) var(--ease-out),
    transform var(--duration-base) var(--ease-out);
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(-8px);
}
</style>
