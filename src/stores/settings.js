import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import { loadState, saveState } from '@/utils/storage'

const DEFAULTS = {
  name: '',
  calorieGoal: 2500,
  proteinGoal: 160,
  carbsGoal: 280,
  fatGoal: 80,
  weightGoal: '',
}

export const useSettingsStore = defineStore('settings', () => {
  const profile = ref({ ...DEFAULTS, ...loadState('settings', {}) })

  watch(profile, (value) => saveState('settings', value), { deep: true })

  const macroCalories = computed(() => {
    const { proteinGoal, carbsGoal, fatGoal } = profile.value
    return Number(proteinGoal || 0) * 4 + Number(carbsGoal || 0) * 4 + Number(fatGoal || 0) * 9
  })

  const displayName = computed(() => profile.value.name.trim())

  function resetSettings() {
    profile.value = { ...DEFAULTS }
  }

  return { profile, macroCalories, displayName, resetSettings }
})
