import ReadingRow from './ReadingRow'

/**
 * Vista de resultados con la lista de lecturas y el contador.
 * Props:
 *   config: ConfigData
 *   readings: Reading[]
 *   onMark: (index, status) => void
 *   onBack: () => void
 *   onHistory: () => void
 */
export default function ResultView({ config, readings, onMark, onBack, onHistory }) {
  const workedCount = readings.filter(r => r.status === 'worked').length
  const total = readings.length
  const allAnswered = total > 0 && readings.every(r => r.status !== 'pending')

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-start justify-center py-10 px-4">
      <div className="w-full max-w-lg space-y-4">

        {/* Guardado automático banner */}
        {allAnswered && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-green-700 font-medium">
            <span>✓</span>
            <span>Turno completado y guardado en el historial.</span>
          </div>
        )}

        {/* Encabezado del turno */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h1 className="text-xl font-bold text-gray-800">{config.workerName}</h1>
              <p className="text-gray-500 text-sm mt-0.5">
                Turno: {config.entryTime} – {config.exitTime}
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={onHistory}
                className="shrink-0 text-sm text-indigo-600 hover:text-indigo-800 font-medium border border-indigo-200 rounded-lg px-3 py-1.5 hover:bg-indigo-50 transition-colors"
              >
                📋 Historial
              </button>
              <button
                onClick={onBack}
                className="shrink-0 text-sm text-blue-600 hover:text-blue-800 font-medium border border-blue-200 rounded-lg px-3 py-1.5 hover:bg-blue-50 transition-colors"
              >
                ← Volver a configurar
              </button>
            </div>
          </div>

          {/* Resumen de descansos */}
          {config.breaks.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <p className="text-xs font-medium text-gray-500 mb-1.5">Descansos</p>
              <div className="flex flex-wrap gap-1.5">
                {config.breaks.map(b => (
                  <span
                    key={b.id}
                    className="text-xs bg-gray-100 text-gray-600 rounded-full px-2.5 py-1"
                  >
                    {b.label ? `${b.label}: ` : ''}{b.start} – {b.end}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Contador de éxitos */}
        <div className="bg-white rounded-2xl shadow-lg p-4 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600">Lecturas exitosas</span>
          <span className={`text-lg font-bold ${workedCount === total && total > 0 ? 'text-green-600' : 'text-gray-800'}`}>
            {workedCount} de {total}
          </span>
        </div>

        {/* Lista de lecturas */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
              Lecturas programadas
            </h2>
          </div>
          <div>
            {readings.map((reading, index) => (
              <ReadingRow
                key={reading.time}
                reading={reading}
                index={index}
                onMark={onMark}
              />
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
