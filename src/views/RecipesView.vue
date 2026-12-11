<script setup>
// Recepty – vyhľadávanie, filter podľa kategórie, obľúbené, triedenie a vlastné recepty.
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Heart, Plus, Search } from '@lucide/vue'
import { useRecipesStore } from '@/stores/recipes'
import { RECIPE_CATEGORIES } from '@/data/recipes'
import { normalizeText } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import FormInput from '@/components/FormInput.vue'
import ChipGroup from '@/components/ChipGroup.vue'
import RecipeCard from '@/components/RecipeCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import BaseModal from '@/components/BaseModal.vue'

const router = useRouter()
const recipesStore = useRecipesStore()

// --- Filter a triedenie ---
const search = ref('')
const category = ref('Všetky')
const categoryOptions = ['Všetky', ...RECIPE_CATEGORIES, 'Obľúbené']
const sortBy = ref('name')

const filteredRecipes = computed(() => {
  // Hľadanie ignoruje diakritiku: "salat" nájde "šalát"
  const query = normalizeText(search.value.trim())

  const result = recipesStore.recipes.filter((recipe) => {
    const matchesCategory =
      category.value === 'Všetky' ||
      (category.value === 'Obľúbené' ? recipesStore.isFavorite(recipe.id) : recipe.category === category.value)
    return matchesCategory && normalizeText(recipe.name).includes(query)
  })

  if (sortBy.value === 'protein') return [...result].sort((a, b) => b.protein - a.protein)
  if (sortBy.value === 'kcal') return [...result].sort((a, b) => a.kcal - b.kcal)
  if (sortBy.value === 'time') return [...result].sort((a, b) => a.time - b.time)
  return result // store už vracia recepty podľa abecedy
})

function openRecipe(id) {
  router.push({ name: 'recipe-detail', params: { slug: id } })
}

// --- Vlastný recept ---
const isAddOpen = ref(false)
const form = ref(emptyForm())
const errors = ref({})

function emptyForm() {
  return {
    name: '',
    category: RECIPE_CATEGORIES[0],
    time: 15,
    kcal: '',
    protein: '',
    carbs: '',
    fat: '',
    ingredients: '',
    steps: '',
  }
}

function openAdd() {
  form.value = emptyForm()
  errors.value = {}
  isAddOpen.value = true
}

const caloriesFromMacros = computed(() =>
  Math.round(Number(form.value.protein || 0) * 4 + Number(form.value.carbs || 0) * 4 + Number(form.value.fat || 0) * 9),
)

// Text z textarea → zoznam riadkov bez prázdnych
function toLines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function saveRecipe() {
  errors.value = {}
  if (form.value.name.trim().length < 2) errors.value.name = 'Zadaj názov receptu.'
  if (!(Number(form.value.kcal) > 0)) errors.value.kcal = 'Zadaj kalórie na porciu (viac ako 0).'
  if (Object.keys(errors.value).length) return

  const id = recipesStore.addRecipe({
    name: form.value.name,
    category: form.value.category,
    time: Number(form.value.time) || 0,
    kcal: Math.round(Number(form.value.kcal)),
    protein: Number(form.value.protein || 0),
    carbs: Number(form.value.carbs || 0),
    fat: Number(form.value.fat || 0),
    ingredients: toLines(form.value.ingredients),
    steps: toLines(form.value.steps),
  })
  isAddOpen.value = false
  openRecipe(id)
}
</script>

<template>
  <section>
    <PageHeader
      eyebrow="Zdravé jedlá s makrami"
      title="Recepty"
      :description="`${recipesStore.recipes.length} receptov s kalóriami a makrami na porciu.`"
    >
      <template #actions>
        <button class="btn btn--primary" type="button" @click="openAdd"><Plus :size="18" /> Vlastný recept</button>
      </template>
    </PageHeader>

    <div class="toolbar">
      <div class="toolbar__row">
        <div class="toolbar__search">
          <Search class="toolbar__search-icon" :size="18" />
          <FormInput v-model="search" label="Hľadať recept" placeholder="napr. losos" />
        </div>

        <div class="toolbar__sort">
          <label class="label" for="recipe-sort">Zoradiť</label>
          <select id="recipe-sort" v-model="sortBy" class="field">
            <option value="name">Podľa názvu</option>
            <option value="protein">Najviac bielkovín</option>
            <option value="kcal">Najmenej kalórií</option>
            <option value="time">Najrýchlejšie</option>
          </select>
        </div>
      </div>

      <ChipGroup v-model="category" :options="categoryOptions" label="Filter podľa kategórie" />
    </div>

    <TransitionGroup v-if="filteredRecipes.length" name="list" tag="div" class="recipe-grid">
      <RecipeCard
        v-for="recipe in filteredRecipes"
        :key="recipe.id"
        :recipe="recipe"
        :is-favorite="recipesStore.isFavorite(recipe.id)"
        @select="openRecipe"
        @toggle-favorite="recipesStore.toggleFavorite"
      />
    </TransitionGroup>

    <EmptyState
      v-else-if="category === 'Obľúbené' && !search"
      :icon="Heart"
      title="Zatiaľ žiadne obľúbené"
      description="Klikni na srdiečko pri recepte a nájdeš ho tu."
    />

    <EmptyState
      v-else
      :icon="Search"
      title="Nič sme nenašli"
      description="Skús iný názov alebo kategóriu, prípadne si pridaj vlastný recept."
    >
      <button class="btn btn--ghost" type="button" @click="openAdd">Pridať vlastný recept</button>
    </EmptyState>

    <BaseModal v-model="isAddOpen" title="Vlastný recept">
      <FormInput v-model="form.name" label="Názov" placeholder="napr. Omeleta so zeleninou" :error="errors.name" />

      <div class="two-cols">
        <div>
          <label class="label" for="recipe-category">Kategória</label>
          <select id="recipe-category" v-model="form.category" class="field">
            <option v-for="item in RECIPE_CATEGORIES" :key="item" :value="item">{{ item }}</option>
          </select>
        </div>
        <FormInput v-model="form.time" label="Čas prípravy" type="number" unit="min" min="0" step="5" />
      </div>

      <div class="three-cols">
        <FormInput v-model="form.protein" label="Bielkoviny" type="number" unit="g" min="0" step="0.1" />
        <FormInput v-model="form.carbs" label="Sacharidy" type="number" unit="g" min="0" step="0.1" />
        <FormInput v-model="form.fat" label="Tuky" type="number" unit="g" min="0" step="0.1" />
      </div>

      <div class="kcal-row">
        <FormInput v-model="form.kcal" label="Kalórie na porciu" type="number" unit="kcal" min="0" :error="errors.kcal" />
        <button class="btn btn--ghost" type="button" :disabled="caloriesFromMacros === 0" @click="form.kcal = caloriesFromMacros">
          Z makier: {{ caloriesFromMacros }}
        </button>
      </div>

      <div>
        <label class="label" for="recipe-ingredients">Suroviny (každá na nový riadok)</label>
        <textarea id="recipe-ingredients" v-model="form.ingredients" class="field" placeholder="3 vajcia&#10;50 g papriky"></textarea>
      </div>

      <div>
        <label class="label" for="recipe-steps">Postup (každý krok na nový riadok)</label>
        <textarea id="recipe-steps" v-model="form.steps" class="field" placeholder="Vajcia rozšľahaj.&#10;Opeč na panvici."></textarea>
      </div>

      <template #footer>
        <button class="btn btn--ghost" type="button" @click="isAddOpen = false">Zrušiť</button>
        <button class="btn btn--primary" type="button" @click="saveRecipe">Uložiť recept</button>
      </template>
    </BaseModal>
  </section>
</template>

<style scoped>
.toolbar {
  display: grid;
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}

.toolbar__row {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-3);
  align-items: end;
}

@media (min-width: 700px) {
  .toolbar__row {
    grid-template-columns: minmax(0, 420px) 220px;
    justify-content: space-between;
  }
}

.toolbar__search {
  position: relative;
}

/* Label poľa vizuálne skryjeme (ostane pre čítačky), vľavo bude ikona lupy */
.toolbar__search :deep(.label) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

.toolbar__search :deep(.field) {
  padding-left: 2.5rem;
}

.toolbar__search-icon {
  position: absolute;
  top: 50%;
  left: var(--space-3);
  z-index: 1;
  transform: translateY(-50%);
  color: var(--color-text-faint);
  pointer-events: none;
}

.recipe-grid {
  display: grid;
  gap: var(--space-3);
}

@media (min-width: 700px) {
  .recipe-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1200px) {
  .recipe-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.two-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.three-cols {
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

.list-enter-active {
  transition:
    opacity var(--duration-base) var(--ease-out),
    transform var(--duration-base) var(--ease-out);
}

.list-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
</style>
