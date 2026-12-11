import { createRouter, createWebHashHistory } from 'vue-router'
import DashboardView from '@/views/DashboardView.vue'

// Hash história (URL ako /#/nutrition): GitHub Pages je statický hosting
// a nevie presmerovať /nutrition na index.html. S hashom obnovenie stránky
// (F5) funguje na každej podstránke bez chyby 404. Bez argumentu berie
// router aktuálnu adresu stránky, takže aplikácia funguje na akejkoľvek ceste.
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView, // úvodná stránka sa načíta hneď
      meta: { title: 'Dashboard' },
    },
    {
      path: '/nutrition',
      name: 'nutrition',
      // Lazy loading: kód stránky sa stiahne až pri prvej návšteve
      component: () => import('@/views/NutritionView.vue'),
      meta: { title: 'Výživa' },
    },
    {
      path: '/recipes',
      name: 'recipes',
      component: () => import('@/views/RecipesView.vue'),
      meta: { title: 'Recepty' },
    },
    {
      // Dynamická trasa: :slug je napr. "losos-so-zemiakmi".
      // props: true odovzdá slug komponentu ako prop (namiesto čítania $route.params)
      path: '/recipes/:slug',
      name: 'recipe-detail',
      component: () => import('@/views/RecipeDetailView.vue'),
      props: true,
      meta: { title: 'Recept' },
    },
    {
      path: '/progress',
      name: 'progress',
      component: () => import('@/views/ProgressView.vue'),
      meta: { title: 'Progres' },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/views/SettingsView.vue'),
      meta: { title: 'Nastavenia' },
    },
    {
      // Akákoľvek neexistujúca adresa → stránka 404
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'Stránka nenájdená' },
    },
  ],
  // Po prechode na inú stránku začni hore
  scrollBehavior() {
    return { top: 0 }
  },
})

// Po každej navigácii nastav titulok karty prehliadača
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · NutriPlanner` : 'NutriPlanner'
})

export default router
