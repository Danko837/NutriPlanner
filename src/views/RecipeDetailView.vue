<script setup>
// Detail receptu – adresa /recipes/:slug (router odovzdá slug ako prop).
// Recept sa dá pridať do kalorického denníka na ľubovoľný deň a v ľubovoľnom počte porcií.
import { computed, ref, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, CalendarPlus, Check, Heart, SearchX } from '@lucide/vue'
import { useRecipesStore } from '@/stores/recipes'
import { MEALS, useNutritionStore } from '@/stores/nutrition'
import { formatDateLong, formatNumber, todayISO } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import BaseModal from '@/components/BaseModal.vue'
import FormInput from '@/components/FormInput.vue'
import QuantityStepper from '@/components/QuantityStepper.vue'

const props = defineProps({
  slug: { type: String, required: true },
})

const router = useRouter()
const recipesStore = useRecipesStore()
const nutritionStore = useNutritionStore()

const recipe = computed(() => recipesStore.getRecipe(props.slug))
const isCustom = computed(() => recipesStore.isCustom(props.slug))
const isFavorite = computed(() => recipesStore.isFavorite(props.slug))

watchEffect(() => {
  if (recipe.value) document.title = `${recipe.value.name} · Nutri Planner`
})

// --- Pridanie do denníka ---
// Kategória receptu → predvolené jedlo dňa
const MEAL_BY_CATEGORY = { Raňajky: 'breakfast', Obed: 'lunch', Večera: 'dinner', Snack: 'snack' }

const isAddOpen = ref(false)
const addForm = ref({ date: todayISO(), meal: 'lunch', servings: 1 })
const addedMessage = ref('')

function openAdd() {
  addForm.value = { date: todayISO(), meal: MEAL_BY_CATEGORY[recipe.value.category] ?? 'lunch', servings: 1 }
  isAddOpen.value = true
}

// Hodnoty prepočítané na zvolený počet porcií
const scaled = computed(() => {
  const servings = addForm.value.servings
  return {
    kcal: Math.round(recipe.value.kcal * servings),
    protein: Math.round(recipe.value.protein * servings * 10) / 10,
    carbs: Math.round(recipe.value.carbs * servings * 10) / 10,
    fat: Math.round(recipe.value.fat * servings * 10) / 10,
  }
})

function servingsText(servings) {
  if (servings === 1) return '1 porcia'
  if (Number.isInteger(servings) && servings >= 5) return `${servings} porcií`
  return `${formatNumber(servings)} porcie`
}

function addToDiary() {
  const { date, meal, servings } = addForm.value
  nutritionStore.addEntry({
    date: date || todayISO(),
    meal,
    name: servings === 1 ? recipe.value.name : `${recipe.value.name} (${servingsText(servings)})`,
    ...scaled.value,
  })
  const mealLabel = MEALS.find((item) => item.id === meal)?.label ?? ''
  addedMessage.value = `Pridané do denníka: ${mealLabel.toLowerCase()}, ${formatDateLong(date || todayISO())}.`
  isAddOpen.value = false
}

// --- Zmazanie vlastného receptu ---
const isDeleteOpen = ref(false)

function deleteRecipe() {
  recipesStore.removeRecipe(props.slug)
  isDeleteOpen.value = false
  router.push({ name: 'recipes' })
}
</script>

<template>
  <section v-if="recipe">
    <RouterLink :to="{ name: 'recipes' }" class="back-link"><ArrowLeft :size="16" /> Recepty</RouterLink>

    <PageHeader :eyebrow="`${recipe.category} · ${recipe.time} min · 1 porcia`" :title="recipe.name">
      <template #actions>
        <button v-if="isCustom" class="btn btn--danger" type="button" @click="isDeleteOpen = true">Zmazať</button>
        <button
          class="btn btn--ghost"
          :class="{ 'fav--active': isFavorite }"
          type="button"
          :aria-pressed="isFavorite"
          @click="recipesStore.toggleFavorite(recipe.id)"
        >
          <Heart :size="16" /> {{ isFavorite ? 'Obľúbený' : 'Do obľúbených' }}
        </button>
        <button class="btn btn--primary" type="button" @click="openAdd">
          <CalendarPlus :size="16" /> Pridať do denníka
        </button>
      </template>
    </PageHeader>

    <Transition name="fade">
      <p v-if="addedMessage" class="added" role="status">
        <Check :size="16" /> {{ addedMessage }}
        <RouterLink :to="{ name: 'nutrition' }">Otvoriť denník</RouterLink>
      </p>
    </Transition>

    <div class="stats">
      <StatCard label="Kalórie" :value="formatNumber(recipe.kcal, 0)" unit="kcal" />
      <StatCard label="Bielkoviny" :value="formatNumber(recipe.protein)" unit="g" />
      <StatCard label="Sacharidy" :value="formatNumber(recipe.carbs)" unit="g" />
      <StatCard label="Tuky" :value="formatNumber(recipe.fat)" unit="g" />
    </div>

    <div class="content">
      <article class="card block">
        <h2 class="block__title">Suroviny</h2>
        <ul v-if="recipe.ingredients?.length" class="ingredients">
          <li v-for="item in recipe.ingredients" :key="item">{{ item }}</li>
        </ul>
        <p v-else class="text-muted">Suroviny neboli zadané.</p>
      </article>

      <article class="card block">
        <h2 class="block__title">Postup</h2>
        <ol v-if="recipe.steps?.length" class="steps">
          <li v-for="(step, index) in recipe.steps" :key="index">{{ step }}</li>
        </ol>
        <p v-else class="text-muted">Postup nebol zadaný.</p>
      </article>
    </div>

    <BaseModal v-model="isAddOpen" title="Pridať do denníka">
      <div class="two-cols">
        <FormInput v-model="addForm.date" label="Deň" type="date" />
        <div>
          <label class="label" for="add-meal">Jedlo dňa</label>
          <select id="add-meal" v-model="addForm.meal" class="field">
            <option v-for="meal in MEALS" :key="meal.id" :value="meal.id">{{ meal.label }}</option>
          </select>
        </div>
      </div>

      <QuantityStepper v-model="addForm.servings" label="Počet porcií" :min="0.5" :max="6" :step="0.5" />

      <p class="preview">
        <span class="num preview__kcal">{{ formatNumber(scaled.kcal, 0) }} kcal</span>
        <span class="text-muted">
          B {{ formatNumber(scaled.protein) }} g · S {{ formatNumber(scaled.carbs) }} g · T {{ formatNumber(scaled.fat) }} g
        </span>
      </p>

      <template #footer>
        <button class="btn btn--ghost" type="button" @click="isAddOpen = false">Zrušiť</button>
        <button class="btn btn--primary" type="button" @click="addToDiary">Pridať</button>
      </template>
    </BaseModal>

    <BaseModal v-model="isDeleteOpen" title="Zmazať recept?">
      <p class="text-muted">Recept „{{ recipe.name }}“ sa natrvalo odstráni. Záznamy v denníku ostanú.</p>
      <template #footer>
        <button class="btn btn--ghost" type="button" @click="isDeleteOpen = false">Zrušiť</button>
        <button class="btn btn--danger" type="button" @click="deleteRecipe">Zmazať</button>
      </template>
    </BaseModal>
  </section>

  <section v-else>
    <EmptyState :icon="SearchX" title="Recept neexistuje" description="Možno bol zmazaný alebo je adresa nesprávna.">
      <RouterLink :to="{ name: 'recipes' }" class="btn btn--primary">Späť na recepty</RouterLink>
    </EmptyState>
  </section>
</template>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  margin-bottom: var(--space-4);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.back-link:hover {
  color: var(--color-text);
  text-decoration: none;
}

.fav--active {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.fav--active :deep(svg) {
  fill: currentColor;
}

.added {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background-color: var(--color-accent-soft);
  font-size: var(--text-sm);
}

.added svg {
  color: var(--color-accent);
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
  margin-bottom: var(--space-5);
}

@media (min-width: 900px) {
  .stats {
    grid-template-columns: repeat(4, 1fr);
  }
}

.content {
  display: grid;
  gap: var(--space-4);
  align-items: start;
}

@media (min-width: 900px) {
  .content {
    grid-template-columns: 2fr 3fr;
  }
}

.block {
  display: grid;
  gap: var(--space-3);
}

.block__title {
  font-size: var(--text-lg);
}

.ingredients {
  display: grid;
  gap: var(--space-2);
  padding: 0;
  list-style: none;
}

.ingredients li {
  display: flex;
  gap: var(--space-2);
}

.ingredients li::before {
  content: '';
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  margin-top: 0.6em;
  border-radius: var(--radius-full);
  background-color: var(--color-accent);
}

.steps {
  display: grid;
  gap: var(--space-3);
  padding: 0;
  list-style: none;
  counter-reset: step;
}

/* Číslovanie krokov cez CSS počítadlo */
.steps li {
  display: grid;
  grid-template-columns: 28px 1fr;
  gap: var(--space-3);
  counter-increment: step;
}

.steps li::before {
  content: counter(step);
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-full);
  background-color: var(--color-surface-3);
  font-family: var(--font-display);
  font-weight: 700;
  color: var(--color-accent);
}

.two-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.preview {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background-color: var(--color-surface-2);
  font-size: var(--text-sm);
}

.preview__kcal {
  font-size: var(--text-xl);
  font-weight: 700;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--duration-base) var(--ease-out);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
