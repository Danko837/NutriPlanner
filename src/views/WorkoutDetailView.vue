<script setup>
// Detail tréningu – adresa /workouts/:id
import { computed, ref, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Pencil, SearchX, Trophy } from '@lucide/vue'
import { useWorkoutsStore } from '@/stores/workouts'
import { useExercisesStore } from '@/stores/exercises'
import { formatDateLong, formatNumber } from '@/utils/format'
import { bestSet, exerciseVolume, setVolume, workoutSetCount, workoutVolume } from '@/utils/workout'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import BaseModal from '@/components/BaseModal.vue'

const props = defineProps({
  id: { type: String, required: true },
})

const router = useRouter()
const workoutsStore = useWorkoutsStore()
const exercisesStore = useExercisesStore()

const workout = computed(() => workoutsStore.getWorkout(props.id))

// Pre každý cvik pripravíme všetko, čo šablóna zobrazí
const exercises = computed(() =>
  workout.value.exercises.map((item) => {
    const best = bestSet(item.sets)
    const record = workoutsStore.getPersonalRecord(item.exerciseId)
    return {
      ...item,
      name: exercisesStore.getExercise(item.exerciseId)?.name ?? 'Zmazaný cvik',
      exists: Boolean(exercisesStore.getExercise(item.exerciseId)),
      best,
      volume: exerciseVolume(item.sets),
      // Rekord padol v tomto tréningu?
      isRecord: record?.workoutId === props.id && record.weight > 0,
    }
  }),
)

watchEffect(() => {
  if (workout.value) document.title = `${workout.value.name} · Nutri Planner`
})

const isDeleteOpen = ref(false)

function deleteWorkout() {
  workoutsStore.deleteWorkout(props.id)
  isDeleteOpen.value = false
  router.push({ name: 'workouts' })
}
</script>

<template>
  <section v-if="workout">
    <RouterLink :to="{ name: 'workouts' }" class="back-link"><ArrowLeft :size="16" /> Tréningy</RouterLink>

    <PageHeader :eyebrow="formatDateLong(workout.date)" :title="workout.name">
      <template #actions>
        <button class="btn btn--danger" type="button" @click="isDeleteOpen = true">Zmazať</button>
        <RouterLink :to="{ name: 'workout-edit', params: { id: workout.id } }" class="btn btn--ghost">
          <Pencil :size="16" /> Upraviť
        </RouterLink>
      </template>
    </PageHeader>

    <div class="stats">
      <StatCard label="Objem" :value="formatNumber(workoutVolume(workout))" unit="kg" />
      <StatCard label="Série" :value="workoutSetCount(workout)" />
      <StatCard label="Cviky" :value="workout.exercises.length" />
    </div>

    <div class="exercises">
      <article v-for="item in exercises" :key="item.exerciseId" class="card exercise">
        <header class="exercise__header">
          <h2 class="exercise__title">
            <RouterLink v-if="item.exists" :to="{ name: 'exercise-detail', params: { slug: item.exerciseId } }">
              {{ item.name }}
            </RouterLink>
            <span v-else>{{ item.name }}</span>
          </h2>
          <span v-if="item.isRecord" class="badge"><Trophy :size="14" /> Osobný rekord</span>
        </header>

        <table class="sets">
          <thead>
            <tr>
              <th scope="col">Séria</th>
              <th scope="col">Opakovania</th>
              <th scope="col">Váha</th>
              <th scope="col">Objem</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(set, index) in item.sets" :key="index" :class="{ 'sets__best': set === item.best }">
              <td class="num">{{ index + 1 }}</td>
              <td class="num">{{ set.reps }}</td>
              <td class="num">{{ formatNumber(set.weight) }} kg</td>
              <td class="num">{{ formatNumber(setVolume(set)) }} kg</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3">Spolu</td>
              <td class="num">{{ formatNumber(item.volume) }} kg</td>
            </tr>
          </tfoot>
        </table>
      </article>
    </div>

    <BaseModal v-model="isDeleteOpen" title="Zmazať tréning?">
      <p class="text-muted">Tréning „{{ workout.name }}“ sa natrvalo odstráni z histórie.</p>
      <template #footer>
        <button class="btn btn--ghost" type="button" @click="isDeleteOpen = false">Zrušiť</button>
        <button class="btn btn--danger" type="button" @click="deleteWorkout">Zmazať</button>
      </template>
    </BaseModal>
  </section>

  <section v-else>
    <EmptyState :icon="SearchX" title="Tréning neexistuje" description="Možno bol zmazaný alebo je adresa nesprávna.">
      <RouterLink :to="{ name: 'workouts' }" class="btn btn--primary">Späť na tréningy</RouterLink>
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

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
  margin-bottom: var(--space-5);
}

/* Na mobile: nepárna posledná karta sa roztiahne na celý riadok */
.stats > :last-child:nth-child(odd) {
  grid-column: 1 / -1;
}

@media (min-width: 700px) {
  .stats {
    grid-template-columns: repeat(3, 1fr);
  }

  .stats > :last-child:nth-child(odd) {
    grid-column: auto;
  }
}

.exercises {
  display: grid;
  gap: var(--space-4);
}

.exercise {
  display: grid;
  gap: var(--space-3);
}

.exercise__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.exercise__title {
  font-size: var(--text-lg);
}

.exercise__title a {
  color: var(--color-text);
}

.exercise__title a:hover {
  color: var(--color-accent);
  text-decoration: none;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: 2px 10px;
  border-radius: var(--radius-full);
  background-color: var(--color-accent-soft);
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-accent);
}

.sets {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}

.sets th {
  padding: var(--space-2) 0;
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-text-muted);
  text-align: left;
}

.sets td {
  padding: var(--space-2) 0;
  border-top: 1px solid var(--color-border);
}

.sets th:last-child,
.sets td:last-child {
  text-align: right;
}

.sets__best td {
  color: var(--color-accent);
}

.sets tfoot td {
  font-weight: 600;
  color: var(--color-text-muted);
}
</style>
