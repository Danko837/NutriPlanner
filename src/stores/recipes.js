import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import { DEFAULT_RECIPES } from '@/data/recipes'
import { loadState, saveState } from '@/utils/storage'
import { slugify } from '@/utils/format'

export const useRecipesStore = defineStore('recipes', () => {
  // Do localStorage ukladáme iba vlastné recepty a id obľúbených. Predvolené sú v kóde.
  const customRecipes = ref(loadState('custom-recipes', []))
  const favoriteIds = ref(loadState('favorite-recipes', []))

  watch(customRecipes, (value) => saveState('custom-recipes', value), { deep: true })
  watch(favoriteIds, (value) => saveState('favorite-recipes', value), { deep: true })

  // Všetky recepty = predvolené + vlastné, zoradené podľa abecedy
  const recipes = computed(() =>
    [...DEFAULT_RECIPES, ...customRecipes.value].sort((a, b) => a.name.localeCompare(b.name, 'sk')),
  )

  const favoriteRecipes = computed(() => recipes.value.filter((recipe) => favoriteIds.value.includes(recipe.id)))

  function getRecipe(id) {
    return recipes.value.find((recipe) => recipe.id === id)
  }

  function isCustom(id) {
    return customRecipes.value.some((recipe) => recipe.id === id)
  }

  function isFavorite(id) {
    return favoriteIds.value.includes(id)
  }

  function toggleFavorite(id) {
    if (isFavorite(id)) {
      favoriteIds.value = favoriteIds.value.filter((favoriteId) => favoriteId !== id)
    } else {
      favoriteIds.value.push(id)
    }
  }

  // Pridá vlastný recept a vráti jeho id (slug)
  function addRecipe(data) {
    const base = slugify(data.name) || 'recept'
    let id = base
    let counter = 2
    // Ak slug už existuje, pridáme číslo: "omeleta-2"
    while (getRecipe(id)) {
      id = `${base}-${counter}`
      counter++
    }
    customRecipes.value.push({ ...data, id, name: data.name.trim(), custom: true })
    return id
  }

  function removeRecipe(id) {
    customRecipes.value = customRecipes.value.filter((recipe) => recipe.id !== id)
    favoriteIds.value = favoriteIds.value.filter((favoriteId) => favoriteId !== id)
  }

  return {
    recipes,
    favoriteRecipes,
    getRecipe,
    isCustom,
    isFavorite,
    toggleFavorite,
    addRecipe,
    removeRecipe,
  }
})
