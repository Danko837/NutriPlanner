import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import { loadState, saveState } from '@/utils/storage'
import { parseISODate, todayISO, toISODate } from '@/utils/format'
import { bestSet, exerciseVolume, workoutVolume } from '@/utils/workout'

// Pondelok aktuálneho týždňa ako "YYYY-MM-DD"
function startOfWeekISO() {
  const date = parseISODate(todayISO())
  const day = (date.getDay() + 6) % 7 // pondelok = 0 … nedeľa = 6
  date.setDate(date.getDate() - day)
  return toISODate(date)
}

export const useWorkoutsStore = defineStore('workouts', () => {
  const workouts = ref(loadState('workouts', []))

  watch(workouts, (value) => saveState('workouts', value), { deep: true })

  // --- Getters (computed) ---

  // Od najnovšieho; pri rovnakom dni neskôr vytvorený tréning vyššie
  const sortedWorkouts = computed(() =>
    [...workouts.value].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt),
  )

  const thisWeekWorkouts = computed(() => {
    const monday = startOfWeekISO()
    return workouts.value.filter((workout) => workout.date >= monday)
  })

  const thisWeekVolume = computed(() =>
    thisWeekWorkouts.value.reduce((sum, workout) => sum + workoutVolume(workout), 0),
  )

  // Objem po týždňoch za posledných N týždňov (pre graf), od najstaršieho
  function getWeeklyVolume(weeks = 8) {
    const result = []
    for (let i = weeks - 1; i >= 0; i--) {
      const start = parseISODate(startOfWeekISO())
      start.setDate(start.getDate() - i * 7)
      const end = new Date(start)
      end.setDate(end.getDate() + 7)
      const startISO = toISODate(start)
      const endISO = toISODate(end)
      const volume = workouts.value
        .filter((workout) => workout.date >= startISO && workout.date < endISO)
        .reduce((sum, workout) => sum + workoutVolume(workout), 0)
      result.push({ weekStart: startISO, value: volume })
    }
    return result
  }

  const totalVolume = computed(() => workouts.value.reduce((sum, workout) => sum + workoutVolume(workout), 0))

  // --- Funkcie na čítanie ---

  function getWorkout(id) {
    return workouts.value.find((workout) => workout.id === id)
  }

  // História jedného cviku naprieč tréningami (od najnovšieho)
  function getExerciseHistory(exerciseId) {
    return sortedWorkouts.value
      .map((workout) => {
        const item = workout.exercises.find((entry) => entry.exerciseId === exerciseId)
        if (!item) return null
        return {
          workoutId: workout.id,
          date: workout.date,
          sets: item.sets,
          bestSet: bestSet(item.sets),
          volume: exerciseVolume(item.sets),
        }
      })
      .filter(Boolean)
  }

  // Osobný rekord = najťažšia séria v celej histórii cviku
  function getPersonalRecord(exerciseId) {
    let record = null
    for (const entry of getExerciseHistory(exerciseId)) {
      const best = entry.bestSet
      if (!record || best.weight > record.weight || (best.weight === record.weight && best.reps > record.reps)) {
        record = { ...best, date: entry.date, workoutId: entry.workoutId }
      }
    }
    return record
  }

  // --- Akcie ---

  function addWorkout(data) {
    const workout = { ...data, id: crypto.randomUUID(), createdAt: Date.now() }
    workouts.value.push(workout)
    return workout.id
  }

  function updateWorkout(id, data) {
    const index = workouts.value.findIndex((workout) => workout.id === id)
    if (index !== -1) {
      workouts.value[index] = { ...workouts.value[index], ...data }
    }
  }

  function deleteWorkout(id) {
    workouts.value = workouts.value.filter((workout) => workout.id !== id)
  }

  return {
    workouts,
    sortedWorkouts,
    thisWeekWorkouts,
    thisWeekVolume,
    totalVolume,
    getWorkout,
    getWeeklyVolume,
    getExerciseHistory,
    getPersonalRecord,
    addWorkout,
    updateWorkout,
    deleteWorkout,
  }
})
