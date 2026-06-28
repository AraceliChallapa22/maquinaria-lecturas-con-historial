/**
 * Convierte "HH:MM" a minutos desde medianoche.
 * @param {string} hhmm
 * @returns {number}
 */
export function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

/**
 * Convierte minutos desde medianoche a "HH:MM" con cero a la izquierda.
 * @param {number} minutes
 * @returns {string}
 */
export function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60).toString().padStart(2, "0")
  const m = (minutes % 60).toString().padStart(2, "0")
  return `${h}:${m}`
}

/**
 * Construye el pool de minutos disponibles (sin descansos).
 * @param {Object} config
 * @returns {number[]}
 */
export function buildMinutePool(config) {
  const start = timeToMinutes(config.entryTime)
  const end = timeToMinutes(config.exitTime)
  const breakRanges = config.breaks.map(b => ({
    start: timeToMinutes(b.start),
    end: timeToMinutes(b.end)
  }))

  const pool = []
  for (let m = start; m < end; m++) {
    const inBreak = breakRanges.some(br => m >= br.start && m < br.end)
    if (!inBreak) pool.push(m)
  }
  return pool
}

/**
 * Mezcla una copia del arreglo usando el algoritmo Fisher-Yates.
 * Nunca muta el arreglo original.
 * @template T
 * @param {T[]} arr
 * @returns {T[]}
 */
export function fisherYates(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Función principal de generación de horario.
 * @param {Object} config
 * @returns {string[]} Array de strings "HH:MM" ordenadas ascendentemente
 */
export function buildSchedule(config) {
  const pool = buildMinutePool(config)
  const shuffled = fisherYates(pool)
  const selected = shuffled.slice(0, config.numReadings)
  selected.sort((a, b) => a - b)
  return selected.map(minutesToTime)
}

/**
 * Valida la configuración del turno.
 * @param {Object} config
 * @returns {string|null} Mensaje de error o null si válido
 */
export function validateConfig(config) {
  const entry = timeToMinutes(config.entryTime)
  const exit = timeToMinutes(config.exitTime)
  if (exit <= entry) return "La hora de salida debe ser posterior a la de entrada."
  for (const b of config.breaks) {
    const bs = timeToMinutes(b.start)
    const be = timeToMinutes(b.end)
    if (be <= bs) return `El descanso "${b.label || b.start}" tiene fin no posterior a inicio.`
  }
  const pool = buildMinutePool(config)
  if (pool.length < config.numReadings)
    return `Solo hay ${pool.length} minuto(s) disponibles para ${config.numReadings} lecturas.`
  return null
}
