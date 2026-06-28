# Documento de Diseño: maquinaria-lecturas

## Visión general

`maquinaria-lecturas` es una aplicación de página única (SPA) construida con **React 18 + Vite + Tailwind CSS**. Su propósito es generar horarios de lectura aleatorios para un turno de trabajo, evitando los intervalos de descanso configurados, y permitir que el operario registre si la máquina funcionó en cada momento de lectura.

La aplicación no requiere servidor ni base de datos: todo el estado reside en memoria del navegador (React state/hooks). La lógica de programación es pura y determinista salvo por la aleatoriedad del mezclado Fisher-Yates.

---

## Arquitectura

La aplicación sigue una arquitectura de componentes React con estado centralizado en un hook personalizado. Se distinguen tres capas:

```
┌──────────────────────────────────────────┐
│               Capa de UI                 │
│   ConfigForm   BreakItem   ResultView    │
│                ReadingRow                │
└───────────────────┬──────────────────────┘
                    │ props / callbacks
┌───────────────────▼──────────────────────┐
│          Capa de Estado (Hook)            │
│              useAppState.js              │
└───────────────────┬──────────────────────┘
                    │ llamadas puras
┌───────────────────▼──────────────────────┐
│           Capa de Utilidades             │
│               schedule.js               │
└──────────────────────────────────────────┘
```

- **Capa de UI**: Componentes React que solo renderizan y emiten eventos.
- **Capa de Estado**: Hook `useAppState` que centraliza el estado de la app y la navegación.
- **Capa de Utilidades**: Funciones puras sin efectos secundarios para la lógica de programación.

---

## Estructura de archivos

```
maquinaria-lecturas/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── utils/
    │   └── schedule.js
    ├── components/
    │   ├── ConfigForm.jsx
    │   ├── BreakItem.jsx
    │   ├── ResultView.jsx
    │   └── ReadingRow.jsx
    └── hooks/
        └── useAppState.js
```

---

## Modelos de datos

### ConfigData – Configuración del turno

```js
{
  workerName: string,          // Nombre del trabajador
  entryTime: string,           // "HH:MM"
  exitTime: string,            // "HH:MM"
  numReadings: number,         // 1–20
  breaks: BreakItem[]
}
```

### BreakItem – Descanso individual

```js
{
  id: string,                  // UUID generado al crear la fila
  start: string,               // "HH:MM"
  end: string,                 // "HH:MM"
  label: string                // Etiqueta opcional (puede ser "")
}
```

### Reading – Lectura individual

```js
{
  time: string,                // "HH:MM" – momento de la lectura
  status: "pending" | "worked" | "not_worked"
}
```

### AppState – Estado global de la aplicación

```js
{
  view: "config" | "result",
  config: ConfigData,
  readings: Reading[]
}
```

---

## Diseño de componentes

### `App.jsx`

Punto de entrada de la UI. Obtiene el estado de `useAppState` y renderiza `ConfigForm` o `ResultView` según `view`.

```jsx
function App() {
  const { state, setConfig, generateReadings, markReading, goToConfig } = useAppState()

  if (state.view === "result") {
    return <ResultView config={state.config} readings={state.readings}
                       onMark={markReading} onBack={goToConfig} />
  }
  return <ConfigForm initialConfig={state.config}
                     onSubmit={(cfg) => { setConfig(cfg); generateReadings(cfg) }} />
}
```

### `ConfigForm.jsx`

Formulario controlado que gestiona su propio estado local (campos del formulario). Al montar recibe `initialConfig` para restaurar valores previos.

Props:
- `initialConfig: ConfigData` – valores por defecto (pueden ser vacíos)
- `onSubmit: (cfg: ConfigData) => void` – callback al confirmar

Responsabilidades:
- Validar los tres casos de error (R1.3, R1.4, R1.5)
- Mostrar mensajes de error inline
- Gestionar la lista dinámica de descansos usando `BreakItem`

### `BreakItem.jsx`

Fila de un descanso dentro del formulario.

Props:
- `breakData: BreakItem`
- `onChange: (id, field, value) => void`
- `onRemove: (id) => void`

### `ResultView.jsx`

Vista de resultados. Muestra el encabezado del turno, la lista de lecturas y el contador.

Props:
- `config: ConfigData`
- `readings: Reading[]`
- `onMark: (index, status) => void`
- `onBack: () => void`

Renderiza una fila `ReadingRow` por cada elemento de `readings`.

### `ReadingRow.jsx`

Fila individual de lectura con los botones de respuesta.

Props:
- `reading: Reading`
- `index: number`
- `onMark: (index, status) => void`

Cuando `reading.status !== "pending"`, oculta los botones y muestra la etiqueta del estado.

---

## Hook: `useAppState.js`

Centraliza todo el estado de la aplicación. Utiliza `useState` de React.

```js
function useAppState() {
  const [state, setState] = useState({
    view: "config",
    config: emptyConfig(),
    readings: []
  })

  function setConfig(cfg) { ... }

  function generateReadings(cfg) {
    const times = buildSchedule(cfg)
    const readings = times.map(t => ({ time: t, status: "pending" }))
    setState(s => ({ ...s, readings, view: "result" }))
  }

  function markReading(index, status) {
    setState(s => {
      const readings = s.readings.map((r, i) => i === index ? { ...r, status } : r)
      return { ...s, readings }
    })
  }

  function goToConfig() {
    setState(s => ({ ...s, view: "config" }))
  }

  return { state, setConfig, generateReadings, markReading, goToConfig }
}
```

---

## Utilidades: `schedule.js`

Todas las funciones son **puras** (sin efectos secundarios).

### `timeToMinutes(hhmm: string): number`

Convierte "HH:MM" a minutos desde medianoche.

```js
function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}
```

### `minutesToTime(minutes: number): string`

Convierte minutos desde medianoche a "HH:MM" con cero a la izquierda.

```js
function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60).toString().padStart(2, "0")
  const m = (minutes % 60).toString().padStart(2, "0")
  return `${h}:${m}`
}
```

### `buildMinutePool(config: ConfigData): number[]`

Construye el pool de minutos disponibles (sin descansos).

```js
function buildMinutePool(config) {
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
```

### `fisherYates(arr: T[]): T[]`

Mezcla una copia del arreglo usando el algoritmo Fisher-Yates. Devuelve un nuevo arreglo.

```js
function fisherYates(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
```

### `buildSchedule(config: ConfigData): string[]`

Función principal de generación. Combina todas las utilidades.

```js
function buildSchedule(config) {
  const pool = buildMinutePool(config)
  const shuffled = fisherYates(pool)
  const selected = shuffled.slice(0, config.numReadings)
  selected.sort((a, b) => a - b)
  return selected.map(minutesToTime)
}
```

### `validateConfig(config: ConfigData): string | null`

Devuelve un mensaje de error si la configuración es inválida, o `null` si es válida.

```js
function validateConfig(config) {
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
```

---

## Flujo de datos

```
Usuario rellena ConfigForm
        │
        ▼
  onSubmit(cfg)
        │
        ▼
  validateConfig(cfg)  ──── error ──▶ mensaje en formulario
        │ ok
        ▼
  buildSchedule(cfg)
   ├── buildMinutePool(cfg)
   ├── fisherYates(pool)
   ├── slice(0, N)
   └── sort + map minutesToTime
        │
        ▼
  setState({ view: "result", readings: [...] })
        │
        ▼
  ResultView renderiza lecturas
        │
   usuario pulsa Sí/No
        │
        ▼
  markReading(index, status)
        │
        ▼
  useState actualiza → re-render → contador actualizado
```

---

## Manejo de errores

| Situación | Respuesta del sistema |
|-----------|----------------------|
| `exitTime <= entryTime` | Mensaje inline en `ConfigForm` |
| `break.end <= break.start` | Mensaje inline en la fila `BreakItem` correspondiente |
| `pool.length < numReadings` | Mensaje inline en `ConfigForm` al intentar generar |
| Formato de hora inválido | Controlado nativamente por `<input type="time">` |

---

## Decisiones de diseño

1. **Sin router externo**: La navegación entre vistas se gestiona con un campo `view` en el estado, evitando dependencias adicionales.
2. **Estado del formulario local, estado de la app global**: `ConfigForm` gestiona su propio estado de campos para evitar re-renders globales durante la escritura. Solo cuando el usuario confirma, el estado sube al hook global.
3. **Funciones puras en `schedule.js`**: Al separar la lógica de negocio de los efectos de React, las utilidades son trivialmente testables.
4. **`fisherYates` devuelve copia**: Nunca muta el arreglo de entrada, facilitando el testing de propiedades invariantes.
5. **IDs en descansos**: Cada `BreakItem` tiene un `id` único (crypto.randomUUID o similar) para gestionar la lista de descansos con estabilidad de clave React.

---

## Propiedades de corrección

*Una propiedad es una característica o comportamiento que debe cumplirse en todas las ejecuciones válidas del sistema. Las propiedades sirven de puente entre las especificaciones legibles por humanos y las garantías de corrección verificables automáticamente.*

### Propiedad 1: Rechazo de turno inválido (salida ≤ entrada)

*Para cualquier* configuración donde la hora de salida sea menor o igual que la hora de entrada, `validateConfig` SHALL devolver un mensaje de error no nulo.

**Valida: Requisito 1.3**

---

### Propiedad 2: Rechazo de descanso inválido (fin ≤ inicio)

*Para cualquier* descanso donde la hora de fin sea menor o igual que la hora de inicio, `validateConfig` SHALL devolver un mensaje de error no nulo.

**Valida: Requisito 1.4**

---

### Propiedad 3: Rechazo por insuficiencia de minutos

*Para cualquier* configuración donde el número de minutos disponibles fuera de descansos sea estrictamente menor que el número de lecturas solicitadas, `validateConfig` SHALL devolver un mensaje de error no nulo.

**Valida: Requisito 1.5**

---

### Propiedad 4: El pool excluye todos los minutos de descanso

*Para cualquier* configuración válida y cualquier minuto contenido en el intervalo `[break.start, break.end)` de algún descanso, ese minuto SHALL no aparecer en el resultado de `buildMinutePool`.

**Valida: Requisito 2.2**

---

### Propiedad 5: Invariante de contenido tras Fisher-Yates

*Para cualquier* arreglo de enteros, el arreglo devuelto por `fisherYates` SHALL contener exactamente los mismos elementos (mismo multiconjunto) que el arreglo original, con la misma cardinalidad.

**Valida: Requisito 2.3**

---

### Propiedad 6: El horario generado contiene exactamente N lecturas válidas

*Para cualquier* configuración válida con N lecturas solicitadas, `buildSchedule` SHALL devolver un arreglo de exactamente N cadenas, donde cada cadena representa un minuto del pool de minutos disponibles, expresado en formato hh:mm.

**Valida: Requisitos 2.4, 2.6**

---

### Propiedad 7: El horario generado está ordenado ascendentemente

*Para cualquier* configuración válida, `buildSchedule` SHALL devolver un arreglo de tiempos donde cada elemento es menor o igual que el siguiente (orden cronológico no decreciente).

**Valida: Requisito 2.5**

---

### Propiedad 8: El contador de éxitos refleja el estado real

*Para cualquier* arreglo de `Reading`, el valor del contador mostrado SHALL ser igual al número de elementos con `status === "worked"`.

**Valida: Requisitos 3.5, 3.6**

---

### Propiedad 9: Marcar una lectura no afecta las demás

*Para cualquier* arreglo de lecturas y cualquier índice válido i, al llamar a `markReading(i, status)`, todas las lecturas con índice distinto de i SHALL mantener su estado previo sin cambios.

**Valida: Requisitos 3.3, 3.4**

---

### Propiedad 10: La vista de resultados muestra todos los datos de configuración

*Para cualquier* configuración válida, la vista de resultados SHALL mostrar el nombre del trabajador, el rango del turno y todos los descansos configurados.

**Valida: Requisito 4.3**

---

### Propiedad 11: Navegación de regreso preserva el estado del formulario

*Para cualquier* configuración introducida por el usuario, navegar a la vista de resultados y luego pulsar "Volver a configurar" SHALL restaurar el formulario con exactamente los mismos valores que tenía antes de generar las lecturas.

**Valida: Requisitos 4.4, 4.5**
