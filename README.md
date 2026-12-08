# GymLog

Fitness aplikácia na sledovanie tréningov, výživy a progresu. Školský projekt na predmet **Frontendové technológie** (UKF Nitra).

**Živá verzia:** https://danko837.github.io/GymLog/

Autor: Daniel Sörös

## Funkcie

- **Dashboard:** pozdrav, týždenné štatistiky, posledné tréningy, dnešná výživa a graf hmotnosti
- **Tréningy:** zápis tréningu (cviky, série, opakovania, váhy), história, detail, úprava a mazanie. Série sa predvyplnia z posledného tréningu daného cviku.
- **Knižnica cvikov:** 25 cvikov, vyhľadávanie bez ohľadu na diakritiku, filter podľa partie, vlastné cviky, detail s osobným rekordom a históriou
- **Výživa:** kalorický denník podľa dní a jedál, bielkoviny, sacharidy a tuky voči cieľu, rýchle pridanie nedávnych jedál
- **Progres:** záznam telesnej hmotnosti, grafy hmotnosti, týždenného objemu a kalórií
- **Nastavenia:** meno, denné ciele, cieľová hmotnosť, vymazanie všetkých dát

Všetky dáta sa ukladajú do `localStorage`, takže po obnovení stránky nič nezmizne.

## Technológie

| Technológia | Použitie |
|---|---|
| Vue.js 3 | Composition API, `<script setup>` |
| Vue Router 5 | 11 trás vrátane dynamických (`/exercises/:slug`, `/workouts/:id`), lazy loading, 404 |
| Pinia | 5 stores (Composition API štýl) |
| JavaScript | bez TypeScriptu |
| HTML5 + CSS3 | sémantické značky, CSS premenné, Grid, Flexbox, media queries, animácie |
| Vite | vývojový server a build |
| localStorage | trvalé ukladanie dát |
| @lucide/vue | SVG ikony |
| ESLint + oxlint | kontrola kvality kódu |

Grafy sú vlastný SVG komponent, bez knižnice.

## Spustenie

Projekt potrebuje Node.js 22.18+ alebo 24.12+.

```bash
npm install       # inštalácia balíčkov (iba prvýkrát)
npm run dev       # vývojový server → http://localhost:5173
npm run build     # produkčný build do priečinka dist
npm run preview   # náhľad produkčného buildu → http://localhost:4173/GymLog/
npm run lint      # kontrola kódu (ESLint + oxlint)
npm run deploy    # build + zverejnenie na GitHub Pages
```

## Štruktúra projektu

```
src/
├─ assets/main.css      dizajnový systém: CSS premenné, reset, tlačidlá, polia
├─ components/          11 znovu použiteľných komponentov
├─ data/exercises.js    predvolená knižnica cvikov
├─ router/index.js      trasy aplikácie
├─ stores/              Pinia stores
├─ utils/               pomocné funkcie (localStorage, formátovanie, výpočty)
├─ views/               stránky (jedna trasa = jeden view)
├─ App.vue              layout: navigácia + RouterView s animáciou
└─ main.js              vytvorenie aplikácie, Pinia, router, fonty
```

## Splnenie požiadaviek

| Požiadavka | Kde v projekte |
|---|---|
| Vue.js 3, Composition API | všetky komponenty používajú `<script setup>`, `ref`, `computed`, `watch` |
| Viac podstránok cez Vue Router | `src/router/index.js`: Dashboard, Tréningy, Cviky, Výživa, Progres, Nastavenia a detailné stránky |
| Pinia | `src/stores/`: settings, exercises, workouts, nutrition, progress |
| Aspoň 5 reusable komponentov | `src/components/`: 11 komponentov (tabuľka nižšie) |
| Props | všetky komponenty, napr. `StatCard` (`label`, `value`, `unit`, `trend`) |
| Emits | `ExerciseCard` (`select`), `SetRow` (`remove`), `BaseModal` a `FormInput` (`update:modelValue`) |
| v-model | `FormInput`, `BaseModal` (`v-model`), `SetRow` (`v-model:reps` + `v-model:weight`) |
| localStorage | `src/utils/storage.js` a `watch(..., { deep: true })` v každom store |
| Responzívny dizajn | mobil: spodná navigácia, desktop: bočný panel (zlom 900 px), mriežky s media queries |
| Žiadne chyby ani warningy | `npm run lint` → 0 chýb, konzola prehliadača bez chýb a warningov |
| GitHub Pages | `npm run deploy` (balík `gh-pages`) a `base: '/GymLog/'` vo `vite.config.js` |

## Komponenty

| Komponent | Props | Emits / v-model | Použitie |
|---|---|---|---|
| `AppSidebar` | `items` | – | navigácia v `App.vue` |
| `PageHeader` | `title`, `eyebrow`, `description` | slot `actions` | hlavička každej stránky |
| `StatCard` | `label`, `value`, `unit`, `hint`, `trend` | – | Dashboard, Tréningy, Progres, detaily |
| `EmptyState` | `title`, `description`, `icon` | predvolený slot | prázdne stavy na všetkých stránkach |
| `FormInput` | `modelValue`, `label`, `type`, `unit`, `error`… | `v-model` | všetky formuláre |
| `BaseModal` | `modelValue`, `title` | `v-model`, sloty | pridanie jedla, váhy, cviku, potvrdenie mazania |
| `ExerciseCard` | `exercise`, `meta`, `action` | `select` | knižnica cvikov aj výber cviku do tréningu |
| `WorkoutCard` | `workout`, `exerciseNames` | – | história tréningov, Dashboard |
| `SetRow` | `index`, `reps`, `weight` | `v-model:reps`, `v-model:weight`, `remove` | editor tréningu |
| `MacroBar` | `label`, `value`, `goal`, `unit`, `color` | – | Výživa, Dashboard |
| `ProgressChart` | `points`, `unit`, `color`, `goal`, `height` | – | Progres, Dashboard |

## Pinia stores

| Store | Stav (`ref`) | Getters (`computed`) | Akcie |
|---|---|---|---|
| `settings` | `profile` | `macroCalories`, `displayName` | `resetSettings` |
| `exercises` | `customExercises` | `exercises` (predvolené + vlastné) | `addExercise`, `removeExercise` |
| `workouts` | `workouts` | `sortedWorkouts`, `thisWeekWorkouts`, `thisWeekVolume` | `addWorkout`, `updateWorkout`, `deleteWorkout` |
| `nutrition` | `entries` | – | `addEntry`, `removeEntry` |
| `progress` | `weights` | `sortedWeights`, `latestWeight`, `change30Days` | `addWeight`, `removeWeight` |

Každý store načíta dáta cez `loadState()` a pri každej zmene ich `watch` uloží cez `saveState()`. Kľúče v `localStorage` majú predponu `gymlog:`.

## Nasadenie

```bash
npm run deploy
```

Príkaz spustí `npm run build` a balík `gh-pages` nahrá obsah priečinka `dist` do vetvy `gh-pages`. GitHub Pages zverejňuje práve túto vetvu (Settings → Pages → Branch: `gh-pages`, priečinok `/`). Zdrojový kód je vo vetve `main`, hotový build vo vetve `gh-pages`.

- `base: '/GymLog/'` vo `vite.config.js`: aplikácia beží na podceste `danko837.github.io/GymLog/`, takže všetky cesty k súborom musia začínať `/GymLog/`.
- Hash história v routeri (`/#/workouts`): GitHub Pages je statický hosting a nevie presmerovať `/workouts` na `index.html`. S hashom funguje obnovenie stránky (F5) na každej podstránke.
- `--nojekyll`: vypne spracovanie cez Jekyll, ktoré by inak mohlo vynechať niektoré súbory.

Po zmene kódu: `git push` (zdrojový kód) a potom `npm run deploy` (nová verzia webu).
