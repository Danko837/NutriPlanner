// Formátovanie dátumov a čísel po slovensky.

// Dnešný dátum ako "2026-12-05" v miestnom čase.
// (toISOString() by vrátil čas v UTC – po polnoci by ukázal včerajšok.)
export function todayISO() {
  return toISODate(new Date())
}

export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// "2026-12-05" → Date o polnoci miestneho času
export function parseISODate(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// "2026-12-05" → "so 5. 12."
export function formatDateShort(iso) {
  return parseISODate(iso).toLocaleDateString('sk-SK', { weekday: 'short', day: 'numeric', month: 'numeric' })
}

// "2026-12-05" → "5. 12." (popisky grafov)
export function formatDayMonth(iso) {
  const date = parseISODate(iso)
  return `${date.getDate()}. ${date.getMonth() + 1}.`
}

// "2026-12-05" → "sobota 5. decembra 2026"
export function formatDateLong(iso) {
  return parseISODate(iso).toLocaleDateString('sk-SK', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// 12480 → "12 480"
export function formatNumber(value, maxDecimals = 1) {
  return Number(value || 0).toLocaleString('sk-SK', { maximumFractionDigits: maxDecimals })
}

// Slovenské skloňovanie podľa čísla: plural(3, 'séria', 'série', 'sérií') → "3 série"
export function plural(count, one, few, many) {
  if (count === 1) return `${count} ${one}`
  if (count >= 2 && count <= 4) return `${count} ${few}`
  return `${count} ${many}`
}

// Text na porovnávanie pri hľadaní: bez diakritiky a malými písmenami ("Mŕtvy" → "mrtvy")
export function normalizeText(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

// Z textu vytvorí slug do URL: "Tuniakový šalát" → "tuniakovy-salat"
export function slugify(text) {
  return normalizeText(text)
    .trim()
    .replace(/[^a-z0-9]+/g, '-') // všetko okrem písmen a číslic → pomlčka
    .replace(/^-+|-+$/g, '') // pomlčky na začiatku a konci preč
}
