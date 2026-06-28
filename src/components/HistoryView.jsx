import { useState } from 'react'
import * as XLSX from 'xlsx'
import { clearHistory } from '../utils/history'

/**
 * Vista de historial de registros guardados.
 * Props:
 *   history: HistoryEntry[]
 *   onBack: () => void
 *   onHistoryCleared: () => void
 */
export default function HistoryView({ history, onBack, onHistoryCleared }) {
  const [confirmClear, setConfirmClear] = useState(false)

  // Número máximo de lecturas en cualquier registro (para las columnas de la tabla)
  const maxReadings = history.reduce((max, e) => Math.max(max, e.readings.length), 0)

  function handleClear() {
    clearHistory()
    onHistoryCleared()
    setConfirmClear(false)
  }

  function handleExport() {
    if (history.length === 0) return

    // Construir filas: una por registro
    const rows = history.map(entry => {
      const row = {
        Nombre: entry.workerName,
        Fecha: entry.date,
        'Hora entrada': entry.entryTime,
        'Hora salida': entry.exitTime,
      }
      // Una columna por cada lectura posible
      for (let i = 0; i < maxReadings; i++) {
        const r = entry.readings[i]
        if (r) {
          row[`Lectura ${i + 1} (hora)`] = r.time
          row[`Lectura ${i + 1} (resultado)`] = r.status === 'worked' ? 'Sí' : 'No'
        } else {
          row[`Lectura ${i + 1} (hora)`] = ''
          row[`Lectura ${i + 1} (resultado)`] = ''
        }
      }
      row['Total exitosas'] = `${entry.workedCount} / ${entry.total}`
      return row
    })

    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Historial')
    XLSX.writeFile(wb, 'historial-lecturas.xlsx')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-start justify-center py-10 px-4">
      <div className="w-full max-w-6xl space-y-4">

        {/* Cabecera */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-gray-800">Historial de registros</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                {history.length === 0
                  ? 'Sin registros guardados'
                  : `${history.length} registro${history.length !== 1 ? 's' : ''}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleExport}
                disabled={history.length === 0}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                ⬇ Exportar a Excel
              </button>
              {!confirmClear ? (
                <button
                  onClick={() => setConfirmClear(true)}
                  disabled={history.length === 0}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-red-100 text-red-700 rounded-lg hover:bg-red-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  🗑 Limpiar historial
                </button>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
                  <span className="text-sm text-red-700">¿Confirmar?</span>
                  <button
                    onClick={handleClear}
                    className="px-3 py-1 text-xs font-semibold bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                  >
                    Sí, borrar
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-1 text-xs font-semibold bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                  >
                    Cancelar
  	          </button>
                </div>
              )}
              <button
                onClick={onBack}
                className="px-4 py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
              >
                ← Volver
              </button>
            </div>
          </div>
        </div>

        {/* Tabla */}
        {history.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-gray-400">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-lg font-medium text-gray-500">No hay registros aún</p>
            <p className="text-sm mt-1">Los turnos completados aparecerán aquí automáticamente.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Nombre</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Fecha</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Entrada</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Salida</th>
                    {Array.from({ length: maxReadings }, (_, i) => (
                      <th key={i} className="text-center px-3 py-3 font-semibold text-gray-600 whitespace-nowrap">
                        L{i + 1}
                      </th>
                    ))}
                    <th className="text-center px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Exitosas</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((entry, rowIdx) => (
                    <tr
                      key={entry.id}
                      className={`border-b border-gray-100 last:border-b-0 ${rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                    >
                      <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">{entry.workerName}</td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{entry.date}</td>
                      <td className="px-4 py-3 text-gray-600 font-mono whitespace-nowrap">{entry.entryTime}</td>
                      <td className="px-4 py-3 text-gray-600 font-mono whitespace-nowrap">{entry.exitTime}</td>
                      {Array.from({ length: maxReadings }, (_, i) => {
                        const r = entry.readings[i]
                        if (!r) return <td key={i} className="px-3 py-3 text-center text-gray-300">—</td>
                        return (
                          <td key={i} className="px-3 py-3 text-center whitespace-nowrap">
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="font-mono text-xs text-gray-500">{r.time}</span>
                              <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                                r.status === 'worked'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}>
                                {r.status === 'worked' ? 'Sí' : 'No'}
                              </span>
                            </div>
                          </td>
                        )
                      })}
                      <td className="px-4 py-3 text-center">
                        <span className={`font-bold text-base ${
                          entry.workedCount === entry.total ? 'text-green-600' : 'text-gray-700'
                        }`}>
                          {entry.workedCount}/{entry.total}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
