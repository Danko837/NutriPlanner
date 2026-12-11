# NutriPlanner

Aplikácia na plánovanie výživy: kalorický denník, recepty s makrami a sledovanie hmotnosti. Školský projekt na predmet **Frontendové technológie** (UKF Nitra).

**Živá verzia:** https://danko837.github.io/NutriPlanner/

Autor: Daniel Sörös

## Funkcie

- **Dashboard:** pozdrav, dnešné kalórie a bielkoviny, priemer za 7 dní, dnešné jedlá, recepty, ktoré sa ešte zmestia do denného cieľa, makrá a graf hmotnosti
- **Výživa:** kalorický denník podľa dní a jedál (raňajky, obed, večera, snack), kalórie a makrá voči cieľu, rýchle pridanie nedávnych jedál, plánovanie aj na budúce dni
- **Recepty:** 12 receptov s kalóriami a makrami na porciu, vyhľadávanie bez ohľadu na diakritiku, filter podľa kategórie, obľúbené, triedenie, vlastné recepty, detail so surovinami a postupom, pridanie do denníka na zvolený deň a počet porcií
- **Progres:** záznam telesnej hmotnosti, grafy hmotnosti, kalórií a bielkovín za posledných 14 dní
- **Nastavenia:** meno, denné ciele kalórií a makier, cieľová hmotnosť, vymazanie všetkých dát

Všetky dáta sa ukladajú do `localStorage`, takže po obnovení stránky nič nezmizne.

## Technológie

| Technológia | Použitie |
|---|---|
| Vue.js 3 | Composition API, `<script setup>` |
| Vue Router 5 | 7 trás vrátane dynamickej (`/recipes/:slug`), lazy loading, stránka 404 |
| Pinia | 4 stores (Composition API štýl) |
| JavaScript | bez TypeScriptu |
| HTML5 + CSS3 | sémantické značky, CSS premenné, Grid, Flexbox, media queries, animácie, CSS počítadlá |
| Vite | vývojový server a build |
| localStorage | trvalé ukladanie dát |
| @lucide/vue | SVG ikony |
| ESLint + oxlint | kontrola kvality kódu |
| gh-pages | nasadenie na GitHub Pages |

Grafy sú vlastný SVG komponent, bez knižnice.

## Spustenie

Projekt potrebuje Node.js 22.18+ alebo 24.12+.

```bash
npm install       # inštalácia balíčkov (iba prvýkrát)
npm run dev       # vývojový server → http://localhost:5173
npm run build     # produkčný build do priečinka dist
npm run preview   # náhľad produkčného buildu → http://localhost:4173
npm run lint      # kontrola kódu (ESLint + oxlint)
npm run deploy    # build + zverejnenie na GitHub Pages
```

## Štruktúra projektu

```
src/
├─ assets/main.css      dizajnový systém: CSS premenné, reset, tlačidlá, polia
├─ components/          11 znovu použiteľných komponentov
├─ data/recipes.js      predvolené recepty
├─ router/index.js      trasy aplikácie
├─ stores/              Pinia stores
├─ utils/               pomocné funkcie (localStorage, formátovanie)
├─ views/               stránky (jedna trasa = jeden view)
├─ App.vue              layout: navigácia + RouterView s animáciou
└─ main.js              vytvorenie aplikácie, Pinia, router, fonty
```

## Splnenie požiadaviek

| Požiadavka | Kde v projekte |
|---|---|
| Vue.js 3, Composition API | všetky komponenty používajú `<script setup>`, `ref`, `computed`, `watch` |
| Viac podstránok cez Vue Router | `src/router/index.js`: Dashboard, Výživa, Recepty, detail receptu, Progres, Nastavenia, 404 |
| Pinia | `src/stores/`: settings, nutrition, recipes, progress |
| Aspoň 5 reusable komponentov | `src/components/`: 11 komponentov (tabuľka nižšie) |
| Props | všetky komponenty, napr. `RecipeCard` (`recipe`, `isFavorite`) |
| Emits | `RecipeCard` (`select`, `toggle-favorite`), `ChipGroup`, `QuantityStepper`, `FormInput` a `BaseModal` (`update:modelValue`) |
| v-model | `FormInput`, `BaseModal`, `ChipGroup`, `QuantityStepper` |
| localStorage | `src/utils/storage.js` a `watch(..., { deep: true })` v každom store |
| Responzívny dizajn | mobil: spodná navigácia, desktop: bočný panel (zlom 900 px), mriežky s media queries |
| Žiadne chyby ani warningy | `npm run lint` → 0 chýb, konzola prehliadača bez chýb a warningov |
| GitHub Pages | `npm run deploy` (balík `gh-pages`) a relatívne cesty (`base: './'`) vo `vite.config.js` |

## Komponenty

| Komponent | Props | Emits / v-model | Použitie |
|---|---|---|---|
| `AppSidebar` | `items` | – | navigácia v `App.vue` |
| `PageHeader` | `title`, `eyebrow`, `description` | slot `actions` | hlavička každej stránky |
| `StatCard` | `label`, `value`, `unit`, `hint`, `trend` | – | Dashboard, Progres, detail receptu |
| `EmptyState` | `title`, `description`, `icon` | predvolený slot | prázdne stavy na všetkých stránkach |
| `FormInput` | `modelValue`, `label`, `type`, `unit`, `error`… | `v-model` | všetky formuláre |
| `BaseModal` | `modelValue`, `title` | `v-model`, sloty | pridanie jedla, receptu, váhy, potvrdenie mazania |
| `ChipGroup` | `modelValue`, `options`, `label` | `v-model` | filter kategórií receptov |
| `QuantityStepper` | `modelValue`, `label`, `min`, `max`, `step`, `unit` | `v-model` | počet porcií pri pridaní receptu do denníka |
| `RecipeCard` | `recipe`, `isFavorite` | `select`, `toggle-favorite` | zoznam receptov, odporúčania na Dashboarde |
| `MacroBar` | `label`, `value`, `goal`, `unit`, `color` | – | Výživa, Dashboard |
| `ProgressChart` | `points`, `unit`, `color`, `goal`, `height` | – | Progres, Dashboard |

## Pinia stores

| Store | Stav (`ref`) | Getters (`computed`) | Akcie |
|---|---|---|---|
| `settings` | `profile` | `macroCalories`, `displayName` | `resetSettings` |
| `nutrition` | `entries` | – | `addEntry`, `removeEntry` |
| `recipes` | `customRecipes`, `favoriteIds` | `recipes` (predvolené + vlastné), `favoriteRecipes` | `addRecipe`, `removeRecipe`, `toggleFavorite` |
| `progress` | `weights` | `sortedWeights`, `latestWeight`, `change30Days` | `addWeight`, `removeWeight` |

Každý store načíta dáta cez `loadState()` a pri každej zmene ich `watch` uloží cez `saveState()`. Kľúče v `localStorage` majú predponu `nutri:`.

## Nasadenie

```bash
npm run deploy
```

Príkaz spustí `npm run build` a balík `gh-pages` nahrá obsah priečinka `dist` do vetvy `gh-pages`. GitHub Pages zverejňuje práve túto vetvu (Settings → Pages → Branch: `gh-pages`, priečinok `/`). Zdrojový kód je vo vetve `main`, hotový build vo vetve `gh-pages`.

- `base: './'` vo `vite.config.js`: cesty k súborom sú relatívne, takže build funguje na akejkoľvek adrese (napr. `danko837.github.io/NutriPlanner/`).
- Hash história v routeri (`/#/recipes`): GitHub Pages je statický hosting a nevie presmerovať `/recipes` na `index.html`. S hashom funguje obnovenie stránky (F5) na každej podstránke.
- `--nojekyll`: vypne spracovanie cez Jekyll, ktoré by inak mohlo vynechať niektoré súbory.

Po zmene kódu: `git push` (zdrojový kód) a potom `npm run deploy` (nová verzia webu).
