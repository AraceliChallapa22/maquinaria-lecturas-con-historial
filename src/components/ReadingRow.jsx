/**
 * Fila individual de lectura con botones Sí/No.
 * Props:
 *   reading: { time: string, status: "pending" | "worked" | "not_worked" }
 *   index: number
 *   onMark: (index, status) => void
 */
export default function ReadingRow({ reading, index, onMark }) {
  return (
    <div className="flex items-center justify-between py-3 px-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
      <div className="flex items-center gap-3">
        <span className="text-sm font-mono text-gray-400 w-6 text-right">{index + 1}.</span>
        <span className="text-lg font-semibold text-gray-800 font-mono tracking-wide">
          {reading.time}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {reading.status === "pending" && (
          <>
            <button
              onClick={() => onMark(index, "worked")}
              className="px-4 py-1.5 text-sm font-medium bg-green-100 text-green-700 rounded-full hover:bg-green-200 active:bg-green-300 transition-colors"
            >
              Sí
            </button>
            <button
              onClick={() => onMark(index, "not_worked")}
              className="px-4 py-1.5 text-sm font-medium bg-red-100 text-red-700 rounded-full hover:bg-red-200 active:bg-red-300 transition-colors"
            >
              No
            </button>
          </>
        )}

        {reading.status === "worked" && (
          <span className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium bg-green-100 text-green-700 rounded-full">
            ✓ Trabajó
          </span>
        )}

        {reading.status === "not_worked" && (
          <span className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium bg-red-100 text-red-700 rounded-full">
            ✗ No trabajó
          </span>
        )}
      </div>
    </div>
  )
}
