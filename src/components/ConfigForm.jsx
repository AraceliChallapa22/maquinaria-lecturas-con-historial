import { useState } from 'react'
import BreakItem from './BreakItem'
import { validateConfig } from '../utils/schedule'

/**
 * Formulario de configuración del turno.
 * Props:
 *   initialConfig: ConfigData
 *   onSubmit: (cfg: ConfigData) => void
 */
export default function ConfigForm({ initialConfig, onSubmit, onHistory }) {
  const [workerName, setWorkerName] = useState(initialConfig.workerName || '')
  const [entryTime, setEntryTime] = useState(initialConfig.entryTime || '08:00')
  const [exitTime, setExitTime] = useState(initialConfig.exitTime || '17:00')
  const [numReadings, setNumReadings] = useState(initialConfig.numReadings || 5)
  const [breaks, setBreaks] = useState(initialConfig.breaks || [])
  const [error, setError] = useState(null)

  function handleAddBreak() {
    setBreaks(prev => [
      ...prev,
      { id: crypto.randomUUID(), start: '10:00', end: '10:30', label: '' }
    ])
  }

  function handleBreakChange(id, field, value) {
    setBreaks(prev => prev.map(b => b.id === id ? { ...b, [field]: value } : b))
  }

  function handleBreakRemove(id) {
    setBreaks(prev => prev.filter(b => b.id !== id))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const cfg = {
      workerName: workerName.trim(),
      entryTime,
      exitTime,
      numReadings: Number(numReadings),
      breaks
    }
    const err = validateConfig(cfg)
    if (err) {
      setError(err)
      return
    }
    setError(null)
    onSubmit(cfg)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-start justify-center py-10 px-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Registro de lecturas</h1>
            <p className="text-gray-500 mt-1 text-sm">Configura el turno para generar las lecturas</p>
          </div>
          <button
            type="button"
            onClick={onHistory}
            className="shrink-0 text-sm text-indigo-600 hover:text-indigo-800 font-medium border border-indigo-200 rounded-lg px-3 py-1.5 hover:bg-indigo-50 transition-colors"
          >
            📋 Historial
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Nombre del trabajador */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre del trabajador
            </label>
            <input
              type="text"
              value={workerName}
              onChange={e => setWorkerName(e.target.value)}
              required
              placeholder="ej. Juan García"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          {/* Horario */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hora de entrada
              </label>
              <input
                type="time"
                value={entryTime}
                onChange={e => setEntryTime(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hora de salida
              </label>
              <input
                type="time"
                value={exitTime}
                onChange={e => setExitTime(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>

          {/* Número de lecturas */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Número de lecturas
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={numReadings}
              onChange={e => setNumReadings(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <p className="text-xs text-gray-400 mt-1">Entre 1 y 20 lecturas</p>
          </div>

          {/* Descansos */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Descansos
              </label>
              <button
                type="button"
                onClick={handleAddBreak}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
              >
                + Añadir descanso
              </button>
            </div>
            {breaks.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-4 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                Sin descansos configurados
              </p>
            )}
            <div className="space-y-2">
              {breaks.map(b => (
                <BreakItem
                  key={b.id}
                  breakData={b}
                  onChange={handleBreakChange}
                  onRemove={handleBreakRemove}
                />
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-sm"
          >
            Generar lecturas
          </button>
        </form>
      </div>
    </div>
  )
}
