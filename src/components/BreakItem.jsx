/**
 * Fila de un descanso dentro del formulario de configuración.
 * Props:
 *   breakData: { id, start, end, label }
 *   onChange: (id, field, value) => void
 *   onRemove: (id) => void
 */
export default function BreakItem({ breakData, onChange, onRemove }) {
  const hasError = breakData.start && breakData.end && breakData.end <= breakData.start

  return (
    <div className="flex flex-wrap items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500 font-medium">Inicio</label>
        <input
          type="time"
          value={breakData.start}
          onChange={e => onChange(breakData.id, 'start', e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-gray-500 font-medium">Fin</label>
        <input
          type="time"
          value={breakData.end}
          onChange={e => onChange(breakData.id, 'end', e.target.value)}
          className={`border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 ${
            hasError ? 'border-red-400 bg-red-50' : 'border-gray-300'
          }`}
        />
      </div>
      <div className="flex flex-col gap-1 flex-1 min-w-[120px]">
        <label className="text-xs text-gray-500 font-medium">Etiqueta (opcional)</label>
        <input
          type="text"
          value={breakData.label}
          onChange={e => onChange(breakData.id, 'label', e.target.value)}
          placeholder="ej. Almuerzo"
          className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-transparent select-none">·</label>
        <button
          type="button"
          onClick={() => onRemove(breakData.id)}
          className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors font-medium"
        >
          Eliminar
        </button>
      </div>
      {hasError && (
        <p className="w-full text-xs text-red-600 mt-1">
          La hora de fin debe ser posterior a la hora de inicio.
        </p>
      )}
    </div>
  )
}
