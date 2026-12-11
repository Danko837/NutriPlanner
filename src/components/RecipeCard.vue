<script setup>
// RecipeCard – karta receptu: názov, kategória, čas, kalórie a makrá.
// Sama nevie, čo sa po kliknutí stane: pošle rodičovi udalosť "select" (otvoriť recept)
// alebo "toggle-favorite" (pridať/odobrať z obľúbených) s id receptu.
import { computed } from 'vue'
import { Clock, Heart } from '@lucide/vue'
import { formatNumber } from '@/utils/format'

const props = defineProps({
  recipe: { type: Object, required: true }, // { id, name, category, time, kcal, protein, carbs, fat }
  isFavorite: { type: Boolean, default: false },
})

const emit = defineEmits(['select', 'toggle-favorite'])

// Podiel kalórií z makier v percentách (pre farebný pruh): bielkoviny a sacharidy 4 kcal/g, tuky 9 kcal/g
const macroShare = computed(() => {
  const protein = props.recipe.protein * 4
  const carbs = props.recipe.carbs * 4
  const fat = props.recipe.fat * 9
  const total = protein + carbs + fat || 1
  return {
    protein: (protein / total) * 100,
    carbs: (carbs / total) * 100,
    fat: (fat / total) * 100,
  }
})
</script>

<template>
  <article class="recipe-card">
    <button class="recipe-card__main" type="button" @click="emit('select', recipe.id)">
      <span class="recipe-card__meta">
        <span class="recipe-card__tag">{{ recipe.category }}</span>
        <span class="recipe-card__time"><Clock :size="13" /> {{ recipe.time }} min</span>
        <span v-if="recipe.custom" class="recipe-card__custom">Vlastný</span>
      </span>

      <span class="recipe-card__name">{{ recipe.name }}</span>

      <span class="recipe-card__numbers">
        <span class="recipe-card__kcal num">{{ formatNumber(recipe.kcal, 0) }} <small>kcal</small></span>
        <span class="recipe-card__macros">
          B {{ formatNumber(recipe.protein) }} · S {{ formatNumber(recipe.carbs) }} · T {{ formatNumber(recipe.fat) }} g
        </span>
      </span>

      <span class="recipe-card__bar" aria-hidden="true">
        <span class="recipe-card__bar-part" :style="{ width: `${macroShare.protein}%`, background: 'var(--color-protein)' }"></span>
        <span class="recipe-card__bar-part" :style="{ width: `${macroShare.carbs}%`, background: 'var(--color-carbs)' }"></span>
        <span class="recipe-card__bar-part" :style="{ width: `${macroShare.fat}%`, background: 'var(--color-fat)' }"></span>
      </span>
    </button>

    <button
      class="recipe-card__fav"
      :class="{ 'recipe-card__fav--active': isFavorite }"
      type="button"
      :aria-label="isFavorite ? `Odobrať z obľúbených: ${recipe.name}` : `Pridať medzi obľúbené: ${recipe.name}`"
      :aria-pressed="isFavorite"
      @click="emit('toggle-favorite', recipe.id)"
    >
      <Heart :size="18" />
    </button>
  </article>
</template>

<style scoped>
.recipe-card {
  position: relative;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  transition:
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.recipe-card:hover {
  border-color: var(--color-border-strong);
  background-color: var(--color-surface-2);
}

.recipe-card:active {
  transform: scale(0.99);
}

.recipe-card__main {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  width: 100%;
  height: 100%;
  padding: var(--space-4) var(--space-5) var(--space-5);
  text-align: left;
  background: none;
  border: none;
  border-radius: inherit;
}

.recipe-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  padding-right: var(--space-7); /* miesto pre srdiečko */
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.recipe-card__tag {
  padding: 1px 8px;
  border-radius: var(--radius-full);
  background-color: var(--color-surface-3);
  color: var(--color-text);
}

.recipe-card__time {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.recipe-card__custom {
  color: var(--color-accent);
}

.recipe-card__name {
  font-size: var(--text-lg);
  font-weight: 600;
  line-height: 1.3;
}

/* margin-top: auto prilepí čísla ku spodku karty, aby boli v rade zarovnané */
.recipe-card__numbers {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2);
  margin-top: auto;
}

.recipe-card__kcal {
  font-size: var(--text-xl);
  font-weight: 700;
}

.recipe-card__kcal small {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text-muted);
}

.recipe-card__macros {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.recipe-card__bar {
  display: flex;
  height: 4px;
  overflow: hidden;
  border-radius: var(--radius-full);
  background-color: var(--color-surface-3);
}

.recipe-card__fav {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  background: none;
  border: none;
  border-radius: var(--radius-full);
  color: var(--color-text-faint);
  transition:
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.recipe-card__fav:hover {
  background-color: var(--color-surface-3);
  color: var(--color-text);
}

.recipe-card__fav:active {
  transform: scale(0.85);
}

.recipe-card__fav--active,
.recipe-card__fav--active:hover {
  color: var(--color-accent);
}

/* Vyplnené srdiečko pri obľúbenom recepte */
.recipe-card__fav--active :deep(svg) {
  fill: currentColor;
}
</style>
