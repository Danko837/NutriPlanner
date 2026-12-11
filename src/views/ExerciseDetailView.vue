<script setup>
// Detail cviku – adresa /exercises/:slug.
// Router odovzdá slug ako prop (v trase je nastavené props: true).
import { computed, ref, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ChevronRight, Dumbbell, SearchX } from '@lucide/vue'
import { useExercisesStore } from '@/stores/exercises'
import { useWorkoutsStore } from '@/stores/workouts'
import { formatDateShort, formatNumber } from '@/utils/format'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import EmptyState from '@/components/EmptyState.vue'
import BaseModal from '@/components/BaseModal.vue'

const props = defineProps({
  slug: { type: String, required: true },
})

const router = useRouter()
const exercisesStore = useExercisesStore()
const workoutsStore = useWorkoutsStore()

const exercise = computed(() => exercisesStore.getExercise(props.slug))
const isCustom = computed(() => exercisesStore.isCustom(props.slug))

// Údaje z tréningov: história od najnovšieho a osobný rekord
const history = computed(() => workoutsStore.getExerciseHistory(props.slug))
const record = computed(() => workoutsStore.getPersonalRecord(props.slug))
const bestVolume = computed(() => Math.max(0, ...history.value.map((entry) => entry.volume)))

// "8 × 80 · 6 × 85" – série jedného tréningu v jednom riadku
function setsSummary(sets) {
  return sets.map((set) => `${set.reps} × ${formatNumber(set.weight)}`).join(' · ')
}

// Titulok karty prehliadača podľa názvu cviku
watchEffect(() => {
  if (exercise.value) document.title = `${exercise.value.name} · Nutri Planner`
})

const isDeleteOpen = ref(false)

function deleteExercise() {
  exercisesStore.removeExercise(props.slug)
  isDeleteOpen.value = false
  router.push({ name: 'exercises' })
}
</script>

<template>
  <section v-if="exercise">
    <RouterLink :to="{ name: 'exercises' }" class="back-link"><ArrowLeft :size="16" /> Knižnica cvikov</RouterLink>

    <PageHeader :eyebrow="`${exercise.muscle} · ${exercise.equipment}`" :title="exercise.name">
      <template v-if="isCustom" #actions>
        <button class="btn btn--danger" type="button" @click="isDeleteOpen = true">Zmazať cvik</button>
      </template>
    </PageHeader>

    <template v-if="history.length">
      <div class="stats">
        <StatCard
          label="Osobný rekord"
          :value="formatNumber(record.weight)"
          unit="kg"
          :hint="`${record.reps} opak. · ${formatDateShort(record.date)}`"
        />
        <StatCard label="Najväčší objem" :value="formatNumber(bestVolume)" unit="kg" hint="v jednom tréningu" />
        <StatCard label="Tréningy" :value="history.length" hint="s týmto cvikom" />
      </div>

      <h2 class="section-title">História</h2>
      <ul class="history">
        <li v-for="entry in history" :key="entry.workoutId">
          <RouterLink :to="{ name: 'workout-detail', params: { id: entry.workoutId } }" class="history__item">
            <span class="eyebrow history__date">{{ formatDateShort(entry.date) }}</span>
            <span class="history__sets num">{{ setsSummary(entry.sets) }}</span>
            <span class="history__volume num">{{ formatNumber(entry.volume) }} kg</span>
            <ChevronRight class="history__arrow" :size="16" aria-hidden="true" />
          </RouterLink>
        </li>
      </ul>
    </template>

    <EmptyState
      v-else
      :icon="Dumbbell"
      title="Zatiaľ bez sérií"
      description="Keď tento cvik zapíšeš v tréningu, uvidíš tu osobný rekord a históriu."
    >
      <RouterLink :to="{ name: 'workout-new' }" class="btn btn--primary">Zapísať tréning</RouterLink>
    </EmptyState>

    <BaseModal v-model="isDeleteOpen" title="Zmazať cvik?">
      <p class="text-muted">Cvik „{{ exercise.name }}“ zmizne z knižnice. Zapísané tréningy ostanú.</p>
      <template #footer>
        <button class="btn btn--ghost" type="button" @click="isDeleteOpen = false">Zrušiť</button>
        <button class="btn btn--danger" type="button" @click="deleteExercise">Zmazať</button>
      </template>
    </BaseModal>
  </section>

  <section v-else>
    <EmptyState :icon="SearchX" title="Cvik neexistuje" description="Možno bol zmazaný alebo je adresa nesprávna.">
      <RouterLink :to="{ name: 'exercises' }" class="btn btn--primary">Späť na knižnicu</RouterLink>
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
  margin-bottom: var(--space-6);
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

.section-title {
  margin-bottom: var(--space-3);
  font-size: var(--text-lg);
}

.history {
  display: grid;
  gap: var(--space-2);
  padding: 0;
  list-style: none;
}

.history__item {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: var(--space-1) var(--space-4);
  align-items: center;
  padding: var(--space-3) var(--space-4);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  transition: border-color var(--duration-fast) var(--ease-out);
}

.history__item:hover {
  border-color: var(--color-border-strong);
  text-decoration: none;
}

.history__date {
  grid-column: 1 / -1;
}

.history__sets {
  font-size: var(--text-lg);
}

.history__volume {
  color: var(--color-text-muted);
}

.history__arrow {
  display: none;
  color: var(--color-text-faint);
}

@media (min-width: 700px) {
  .history__item {
    grid-template-columns: 90px 1fr auto auto;
  }

  .history__date {
    grid-column: auto;
  }

  .history__arrow {
    display: block;
  }
}
</style>
