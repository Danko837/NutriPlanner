import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { loadState, saveState } from '@/utils/storage'

export const MEALS = [
  { id: 'breakfast', label: 'Raňajky' },
  { id: 'lunch', label: 'Obed' },
  { id: 'dinner', label: 'Večera' },
  { id: 'snack', label: 'Snack' },
]

export const useNutritionStore = defineStore('nutrition', () => {
  const entries = ref(loadState('nutrition', []))

  watch(entries, (value) => saveState('nutrition', value), { deep: true })

  function getEntriesForDate(date) {
    const order = MEALS.map((meal) => meal.id)
    return entries.value
      .filter((entry) => entry.date === date)
      .sort((a, b) => order.indexOf(a.meal) - order.indexOf(b.meal))
  }

  function getTotalsForDate(date) {
    return getEntriesForDate(date).reduce(
      (totals, entry) => ({
        kcal: totals.kcal + entry.kcal,
        protein: totals.protein + entry.protein,
        carbs: totals.carbs + entry.carbs,
        fat: totals.fat + entry.fat,
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 },
    )
  }

  function getLoggedDates() {
    return [...new Set(entries.value.map((entry) => entry.date))].sort()
  }

  function addEntry(data) {
    entries.value.push({
      id: crypto.randomUUID(),
      date: data.date,
      meal: data.meal,
      name: data.name.trim(),
      kcal: Math.round(Number(data.kcal || 0)),
      protein: Math.round(Number(data.protein || 0) * 10) / 10,
      carbs: Math.round(Number(data.carbs || 0) * 10) / 10,
      fat: Math.round(Number(data.fat || 0) * 10) / 10,
    })
  }

  function removeEntry(id) {
    entries.value = entries.value.filter((entry) => entry.id !== id)
  }

  return { entries, getEntriesForDate, getTotalsForDate, getLoggedDates, addEntry, removeEntry }
})
