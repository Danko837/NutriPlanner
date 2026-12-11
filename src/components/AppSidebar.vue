<script setup>
// AppSidebar – hlavná navigácia.
// Na počítači je to bočný panel vľavo, na mobile spodná lišta s ikonami.
// Položky dostane cez prop "items", takže komponent nemá natvrdo zapísané stránky.
import { useRoute } from 'vue-router'

defineProps({
  items: {
    type: Array,
    required: true,
    // Každá položka: { to: '/recipes', label: 'Recepty', icon: ChefHat }
  },
})

const route = useRoute()

// Položka je aktívna aj na podstránkach: "Recepty" svieti aj na /recipes/losos-so-zemiakmi.
// Dashboard ("/") len na presnej adrese, inak by svietil vždy.
function isActive(path) {
  return path === '/' ? route.path === '/' : route.path.startsWith(path)
}
</script>

<template>
  <aside class="sidebar">
    <RouterLink to="/" class="sidebar__brand" aria-label="NutriPlanner – dashboard">
      <span class="sidebar__mark" aria-hidden="true"></span>
      <span class="sidebar__wordmark">Nutri<span>Planner</span></span>
    </RouterLink>

    <nav class="sidebar__nav" aria-label="Hlavná navigácia">
      <RouterLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="sidebar__link"
        :class="{ 'is-active': isActive(item.to) }"
        :aria-current="isActive(item.to) ? 'page' : undefined"
      >
        <component :is="item.icon" class="sidebar__icon" :size="20" :stroke-width="1.75" />
        <span class="sidebar__label">{{ item.label }}</span>
      </RouterLink>
    </nav>

    <p class="sidebar__footer">Dáta sa ukladajú iba v tomto prehliadači.</p>
  </aside>
</template>

<style scoped>
/* ---------- Mobil: spodná lišta ---------- */
.sidebar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 50;
  background-color: rgb(10 10 10 / 0.9);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--color-border);
  padding-bottom: env(safe-area-inset-bottom); /* výrez na iPhone */
}

.sidebar__brand,
.sidebar__footer {
  display: none;
}

.sidebar__nav {
  display: grid;
  grid-auto-columns: 1fr; /* rovnako široké stĺpce pre ľubovoľný počet položiek */
  grid-auto-flow: column;
}

.sidebar__link {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: var(--space-2) 0;
  font-size: 0.625rem;
  font-weight: 500;
  color: var(--color-text-muted);
  text-decoration: none;
  transition: color var(--duration-fast) var(--ease-out);
}

.sidebar__link:hover {
  color: var(--color-text);
  text-decoration: none;
}

/* Aktívna položka (trieda is-active z funkcie isActive) */
.sidebar__link.is-active {
  color: var(--color-accent);
}

/* ---------- Počítač: bočný panel ---------- */
@media (min-width: 900px) {
  .sidebar {
    top: 0;
    right: auto;
    width: var(--sidebar-width);
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    padding: var(--space-6) var(--space-4);
    background-color: var(--color-bg);
    backdrop-filter: none;
    border-top: none;
    border-right: 1px solid var(--color-border);
  }

  .sidebar__brand {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: 0 var(--space-3);
    text-decoration: none;
  }

  .sidebar__mark {
    width: 12px;
    height: 24px;
    background-color: var(--color-accent);
    border-radius: 3px;
    transform: skewX(-12deg);
  }

  .sidebar__wordmark {
    font-family: var(--font-display);
    font-size: var(--text-xl);
    font-weight: 700;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    color: var(--color-text);
  }

  .sidebar__wordmark span {
    color: var(--color-accent);
  }

  .sidebar__nav {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .sidebar__link {
    position: relative;
    flex-direction: row;
    gap: var(--space-3);
    padding: var(--space-3);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    transition:
      color var(--duration-fast) var(--ease-out),
      background-color var(--duration-fast) var(--ease-out);
  }

  .sidebar__link:hover {
    background-color: var(--color-surface);
  }

  .sidebar__link.is-active {
    background-color: var(--color-surface-2);
    color: var(--color-text);
  }

  /* Zelený pásik vľavo pri aktívnej položke */
  .sidebar__link.is-active::before {
    content: '';
    position: absolute;
    top: 25%;
    bottom: 25%;
    left: 0;
    width: 3px;
    border-radius: var(--radius-full);
    background-color: var(--color-accent);
  }

  .sidebar__link.is-active .sidebar__icon {
    color: var(--color-accent);
  }

  .sidebar__footer {
    display: block;
    margin-top: auto;
    padding: 0 var(--space-3);
    font-size: var(--text-xs);
    color: var(--color-text-faint);
  }
}
</style>
