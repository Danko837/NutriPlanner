export function todayISO() {
  return toISODate(new Date())
}

export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseISODate(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatDateShort(iso) {
  return parseISODate(iso).toLocaleDateString('sk-SK', { weekday: 'short', day: 'numeric', month: 'numeric' })
}

export function formatDayMonth(iso) {
  const date = parseISODate(iso)
  return `${date.getDate()}. ${date.getMonth() + 1}.`
}

export function formatDateLong(iso) {
  return parseISODate(iso).toLocaleDateString('sk-SK', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatNumber(value, maxDecimals = 1) {
  return Number(value || 0).toLocaleString('sk-SK', { maximumFractionDigits: maxDecimals })
}

export function normalizeText(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function slugify(text) {
  return normalizeText(text)
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
