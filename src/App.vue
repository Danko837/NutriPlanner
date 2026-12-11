<script setup>
// Koreňový komponent: navigácia + obsah aktuálnej stránky.
import { ChartLine, ChefHat, Dumbbell, LayoutDashboard, Library, Settings, Utensils } from '@lucide/vue'
import AppSidebar from '@/components/AppSidebar.vue'

// Položky menu – poradie tu určuje poradie v navigácii
const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/workouts', label: 'Tréningy', icon: Dumbbell },
  { to: '/exercises', label: 'Cviky', icon: Library },
  { to: '/nutrition', label: 'Výživa', icon: Utensils },
  { to: '/recipes', label: 'Recepty', icon: ChefHat },
  { to: '/progress', label: 'Progres', icon: ChartLine },
  { to: '/settings', label: 'Nastavenia', icon: Settings },
]
</script>

<template>
  <div class="app">
    <AppSidebar :items="navItems" />

    <main class="app-main">
      <!-- v-slot nám dá komponent stránky, aby sme ho mohli obaliť animáciou.
           :key podľa adresy: pri zmene URL sa stránka vytvorí nanovo, aj keď
           dve trasy používajú rovnaký komponent (napr. úprava → nový tréning). -->
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<style scoped>
.app-main {
  max-width: var(--content-max-width);
  margin: 0 auto;
  /* dole miesto pre mobilnú lištu */
  padding: var(--space-5) var(--space-4) calc(var(--space-7) + 40px);
}

@media (min-width: 900px) {
  .app {
    padding-left: var(--sidebar-width);
  }

  .app-main {
    padding: var(--space-7) var(--space-6);
  }
}

/* Prechod medzi stránkami: stará zmizne, nová jemne vyjde zdola */
.page-enter-active,
.page-leave-active {
  transition:
    opacity var(--duration-base) var(--ease-out),
    transform var(--duration-base) var(--ease-out);
}

.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.page-leave-to {
  opacity: 0;
}
</style>
