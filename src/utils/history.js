const STORAGE_KEY = 'maquinaria-lecturas-history'

/**
 * Lee el historial completo desde localStorage.
 * @returns {HistoryEntry[]}
 */
export function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

/**
 * Guarda una nueva entrada en el historial.
 * La entrada se añade al principio (más reciente primero).
 * @param {HistoryEntry} entry
 */
export function saveHistoryEntry(entry) {
  const history = loadHistory()
  history.unshift(entry)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
}

/**
 * Borra todo el historial.
 */
export function clearHistory() {
  localStorage.removeItem(STORAGE_KEY)
}

/**
 * Construye una entrada de historial a partir de la config y las lecturas.
 * @param {Object} config
 * @param {Array} readings
 * @returns {HistoryEntry}
 */
export function buildHistoryEntry(config, readings) {
  return {
    id: crypto.randomUUID(),
    date: new Date().toLocaleDateString('es-ES'),
    workerName: config.workerName,
    entryTime: config.entryTime,
    exitTime: config.exitTime,
    readings: readings.map(r => ({ time: r.time, status: r.status })),
    workedCount: readings.filter(r => r.status === 'worked').length,
    total: readings.length,
  }
}
