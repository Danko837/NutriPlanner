<script setup>
// 404 – zobrazí sa pre každú adresu, ktorá nemá vlastnú trasu v routeri.
import { Compass } from '@lucide/vue'
import EmptyState from '@/components/EmptyState.vue'
</script>

<template>
  <section class="not-found">
    <EmptyState :icon="Compass" title="Stránka nenájdená" description="Táto adresa v Nutri Planneri neexistuje.">
      <RouterLink to="/" class="btn btn--primary">Späť na dashboard</RouterLink>
    </EmptyState>
  </section>
</template>

<style scoped>
.not-found {
  padding-top: var(--space-7);
}
</style>
