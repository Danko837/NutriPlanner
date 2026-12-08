import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import { loadState, saveState } from '@/utils/storage'
import { parseISODate, todayISO, toISODate } from '@/utils/format'

// Telesná hmotnosť: jeden záznam na deň { id, date: '2026-12-05', weight: 82.4 }

export const useProgressStore = defineStore('progress', () => {
  const weights = ref(loadState('weights', []))

  watch(weights, (value) => saveState('weights', value), { deep: true })

  // Od najstaršieho po najnovší (poradie pre graf)
  const sortedWeights = computed(() => [...weights.value].sort((a, b) => a.date.localeCompare(b.date)))

  const latestWeight = computed(() => sortedWeights.value.at(-1) ?? null)

  // Zmena hmotnosti za posledných 30 dní (záporná = schudnutie)
  const change30Days = computed(() => {
    if (!latestWeight.value) return null
    const from = parseISODate(todayISO())
    from.setDate(from.getDate() - 30)
    const fromISO = toISODate(from)
    // Prvý záznam za posledných 30 dní slúži ako začiatok
    const start = sortedWeights.value.find((entry) => entry.date >= fromISO)
    if (!start || start.id === latestWeight.value.id) return null
    return Math.round((latestWeight.value.weight - start.weight) * 10) / 10
  })

  // Ak už pre daný deň záznam existuje, prepíšeme ho
  function addWeight(date, weight) {
    const value = Math.round(Number(weight) * 10) / 10
    const existing = weights.value.find((entry) => entry.date === date)
    if (existing) {
      existing.weight = value
    } else {
      weights.value.push({ id: crypto.randomUUID(), date, weight: value })
    }
  }

  function removeWeight(id) {
    weights.value = weights.value.filter((entry) => entry.id !== id)
  }

  return { weights, sortedWeights, latestWeight, change30Days, addWeight, removeWeight }
})
