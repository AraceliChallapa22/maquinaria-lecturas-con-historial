# Plan de implementación: maquinaria-lecturas

## Visión general

Aplicación de página única React 18 + Vite + Tailwind CSS para generar horarios de lectura aleatorios en turnos de trabajo. La implementación sigue el orden: scaffolding del proyecto → lógica pura → estado global → componentes de UI → integración final.

## Tareas

- [x] 1. Scaffolding del proyecto con Vite + React + Tailwind CSS
  - Inicializar el proyecto con `npm create vite@latest maquinaria-lecturas -- --template react`
  - Instalar y configurar Tailwind CSS: `npm install -D tailwindcss postcss autoprefixer` y `npx tailwindcss init -p`
  - Configurar `tailwind.config.js` con el patrón `./src/**/*.{js,jsx}`
  - Añadir las directivas `@tailwind` a `src/index.css`
  - Limpiar `App.jsx` de contenido de ejemplo de Vite
  - _Requisitos: 4.1_

- [x] 2. Implementar utilidades de programación en `src/utils/schedule.js`
  - [x] 2.1 Implementar `timeToMinutes(hhmm)` y `minutesToTime(minutes)`
    - Conversión bidireccional entre cadena "HH:MM" y entero de minutos desde medianoche
    - `timeToMinutes("08:30")` → `510`; `minutesToTime(510)` → `"08:30"`
    - _Requisitos: 2.6_

  - [ ]* 2.2 Escribir prueba de propiedad: round-trip de conversión de tiempo
    - **Propiedad 6 (parcial): Round-trip minutesToTime ∘ timeToMinutes**
    - Generar minutos enteros aleatorios en rango `[0, 1439]`, verificar que `timeToMinutes(minutesToTime(m)) === m`
    - Generar cadenas "HH:MM" válidas aleatorias, verificar que `minutesToTime(timeToMinutes(s)) === s`
    - **Valida: Requisito 2.6**

  - [x] 2.3 Implementar `buildMinutePool(config)`
    - Iterar minutos `[entryTime, exitTime)` y excluir los que caigan en `[break.start, break.end)`
    - _Requisitos: 2.1, 2.2_

  - [ ]* 2.4 Escribir prueba de propiedad: el pool excluye minutos de descanso
    - **Propiedad 4: El pool excluye todos los minutos de descanso**
    - Para cualquier configuración válida con descansos, ningún minuto del pool debe pertenecer al intervalo de ningún descanso
    - **Valida: Requisito 2.2**

  - [x] 2.5 Implementar `fisherYates(arr)`
    - Devolver copia mezclada; nunca mutar el arreglo original
    - _Requisitos: 2.3_

  - [ ]* 2.6 Escribir prueba de propiedad: invariante de contenido de Fisher-Yates
    - **Propiedad 5: Invariante de contenido tras Fisher-Yates**
    - Para cualquier arreglo de enteros, el resultado mezclado debe tener los mismos elementos (mismo multiconjunto) que el original
    - **Valida: Requisito 2.3**

  - [x] 2.7 Implementar `buildSchedule(config)`
    - Encadenar `buildMinutePool` → `fisherYates` → `slice(0, N)` → `sort` → `map(minutesToTime)`
    - _Requisitos: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [ ]* 2.8 Escribir prueba de propiedad: horario generado es válido y ordenado
    - **Propiedad 6: El horario generado contiene exactamente N lecturas válidas**
    - **Propiedad 7: El horario generado está ordenado ascendentemente**
    - Para cualquier configuración válida, `buildSchedule` debe devolver exactamente N cadenas hh:mm ordenadas cronológicamente, todas dentro del pool disponible
    - **Valida: Requisitos 2.4, 2.5, 2.6**

  - [x] 2.9 Implementar `validateConfig(config)`
    - Verificar `exitTime > entryTime`, luego cada `break.end > break.start`, luego `pool.length >= numReadings`
    - Devolver `null` si válido o cadena de error descriptiva
    - _Requisitos: 1.3, 1.4, 1.5_

  - [ ]* 2.10 Escribir pruebas de propiedad: validación rechaza configuraciones inválidas
    - **Propiedad 1: Rechazo de turno inválido (salida ≤ entrada)**
    - **Propiedad 2: Rechazo de descanso inválido (fin ≤ inicio)**
    - **Propiedad 3: Rechazo por insuficiencia de minutos**
    - Para cualquier configuración que viole cada regla, `validateConfig` debe devolver un error no nulo
    - **Valida: Requisitos 1.3, 1.4, 1.5**

- [x] 3. Checkpoint — verificar lógica pura
  - Asegurarse de que todas las pruebas de utilidades pasan. Consultar al usuario si surgen dudas.

- [x] 4. Implementar el hook `src/hooks/useAppState.js`
  - Definir estado inicial: `{ view: "config", config: emptyConfig(), readings: [] }`
  - Implementar `setConfig(cfg)` para actualizar la configuración sin cambiar la vista
  - Implementar `generateReadings(cfg)`: llama a `buildSchedule`, mapea a `Reading[]`, cambia `view` a `"result"`
  - Implementar `markReading(index, status)`: actualiza `status` de la lectura en `index` sin mutar el resto
  - Implementar `goToConfig()`: cambia `view` a `"config"` preservando `config`
  - _Requisitos: 3.3, 3.4, 4.2, 4.4, 4.5_

- [ ]* 4.1 Escribir pruebas de propiedad para el hook
  - **Propiedad 9: Marcar una lectura no afecta las demás**
  - **Propiedad 11: Navegación de regreso preserva el estado del formulario**
  - Verificar que `markReading(i, status)` solo modifica el índice `i`
  - Verificar que `goToConfig()` preserva `state.config` sin cambios
  - **Valida: Requisitos 3.3, 3.4, 4.4, 4.5**

- [x] 5. Implementar componente `src/components/BreakItem.jsx`
  - Renderizar tres inputs: hora inicio (`type="time"`), hora fin (`type="time"`), etiqueta (texto)
  - Botón "Eliminar" que llama a `onRemove(id)`
  - Mostrar mensaje de error inline si `break.end <= break.start`
  - Props: `breakData`, `onChange(id, field, value)`, `onRemove(id)`
  - _Requisitos: 1.2, 1.4_

- [x] 6. Implementar componente `src/components/ConfigForm.jsx`
  - Estado local para todos los campos del formulario; inicializar desde `initialConfig`
  - Campos: nombre del trabajador (texto), hora entrada (`type="time"`), hora salida (`type="time"`), número de lecturas (`type="number"`, min=1, max=20)
  - Lista dinámica de `BreakItem`: botón "Añadir descanso" que inserta un nuevo descanso con `crypto.randomUUID()`
  - Al enviar: llamar a `validateConfig`; si hay error mostrarlo inline; si no, llamar a `onSubmit(cfg)`
  - Mostrar mensaje de error general (pool insuficiente) en la parte superior del formulario
  - Props: `initialConfig`, `onSubmit`
  - _Requisitos: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

- [x] 7. Implementar componente `src/components/ReadingRow.jsx`
  - Mostrar la hora de lectura en formato hh:mm
  - Si `reading.status === "pending"`: mostrar botones "Sí" y "No"
  - Si `reading.status === "worked"`: mostrar etiqueta "✓ Trabajó" (ocultar botones)
  - Si `reading.status === "not_worked"`: mostrar etiqueta "✗ No trabajó" (ocultar botones)
  - Props: `reading`, `index`, `onMark(index, status)`
  - _Requisitos: 3.1, 3.2, 3.3, 3.4_

- [x] 8. Implementar componente `src/components/ResultView.jsx`
  - Encabezado: nombre del trabajador, rango del turno (`entryTime – exitTime`), lista de descansos con etiquetas
  - Lista de `ReadingRow` por cada elemento de `readings`
  - Contador de éxitos: calcular `X = readings.filter(r => r.status === "worked").length` y mostrar "X de N lecturas exitosas"
  - Botón "Volver a configurar" que llama a `onBack()`
  - Props: `config`, `readings`, `onMark`, `onBack`
  - _Requisitos: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 4.3, 4.4_

- [ ]* 8.1 Escribir prueba de propiedad: contador refleja el estado real
  - **Propiedad 8: El contador de éxitos refleja el estado real**
  - **Propiedad 10: La vista de resultados muestra todos los datos de configuración**
  - Para cualquier arreglo de lecturas con estados arbitrarios, el contador mostrado debe igualar `count(status === "worked")`
  - Para cualquier configuración, la vista de resultados debe incluir nombre, rango y todos los descansos
  - **Valida: Requisitos 3.5, 3.6, 4.3**

- [x] 9. Integrar todo en `src/App.jsx` usando `useAppState`
  - Renderizar `ConfigForm` cuando `state.view === "config"`, pasando `initialConfig={state.config}` y `onSubmit`
  - Renderizar `ResultView` cuando `state.view === "result"`, pasando `config`, `readings`, `onMark` y `onBack`
  - En `onSubmit`: llamar a `setConfig(cfg)` y luego a `generateReadings(cfg)`
  - _Requisitos: 1.6, 2.1–2.6, 4.1, 4.2, 4.4_

- [x] 10. Estilos con Tailwind CSS
  - Aplicar estilos responsivos a `ConfigForm`: layout de columna centrado, espaciado uniforme, inputs con borde redondeado
  - Estilar `BreakItem` con disposición en fila (flex) y botón de eliminar con color destructivo
  - Estilar `ResultView`: encabezado destacado, tabla/lista de lecturas con líneas separadoras
  - Estilar `ReadingRow`: botones "Sí" (verde) y "No" (rojo); etiquetas de estado con colores correspondientes
  - Hacer la interfaz usable en móvil (viewport < 640 px)
  - _Requisitos: 1.1, 3.1, 3.2, 4.1_

- [x] 11. Checkpoint final — verificar integración completa
  - Asegurarse de que todas las pruebas pasan y que el flujo completo funciona: configurar → generar → registrar lecturas → volver a configurar con datos preservados. Consultar al usuario si surgen dudas.

## Notas

- Las tareas marcadas con `*` son opcionales y pueden omitirse para una entrega más rápida.
- Cada tarea referencia los requisitos específicos para trazabilidad.
- Las pruebas de propiedades validan invariantes universales de las funciones puras de `schedule.js` y del hook.
- Las pruebas de propiedades se pueden implementar con [fast-check](https://github.com/dubzzz/fast-check) (compatible con Vitest/Jest).
- No se necesita router externo: la navegación se gestiona con el campo `view` del estado global.
