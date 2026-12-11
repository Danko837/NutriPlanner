// Pomocné funkcie pre localStorage.
// localStorage vie uložiť iba text, preto dáta prevádzame na JSON a späť.
// Všetky kľúče majú predponu "nutri:", aby sa nemiešali s inými webmi na rovnakej doméne.

const PREFIX = 'nutri:'

// Načíta hodnotu. Ak neexistuje alebo je poškodená, vráti fallback.
export function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

// Uloží hodnotu. Chyba (plné úložisko, súkromný režim) aplikáciu nezhodí.
export function saveState(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Dáta sa neuložia, ale aplikácia beží ďalej
  }
}

// Vymaže všetky dáta Nutri Plannera z tohto prehliadača.
export function clearAllState() {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(PREFIX))
    .forEach((key) => localStorage.removeItem(key))
}
