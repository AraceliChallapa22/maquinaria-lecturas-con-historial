# Documento de Requisitos: maquinaria-lecturas

## Introducción

Aplicación de página única desarrollada con React 18 + Vite + Tailwind CSS que permite generar horarios de lectura aleatorios para un turno de trabajo. El sistema evita asignar lecturas durante los descansos configurados y registra si la máquina funcionó o no en cada lectura programada.

## Glosario

- **Turno**: Período de trabajo definido por una hora de entrada y una hora de salida.
- **Lectura**: Momento específico dentro del turno (expresado como hh:mm) en el que el operario verifica el funcionamiento de la máquina.
- **Descanso**: Intervalo de tiempo dentro del turno durante el cual no se asignan lecturas.
- **Pool de minutos**: Conjunto de todos los minutos disponibles del turno, excluyendo los intervalos de descanso.
- **Planificador**: Módulo del sistema responsable de calcular los momentos de lectura.
- **Formulario de configuración**: Vista del sistema donde el usuario introduce los parámetros del turno.
- **Vista de resultados**: Vista del sistema donde se muestran las lecturas generadas y se registran los resultados.
- **Resultado de lectura**: Estado de una lectura individual, que puede ser "trabajó" o "no trabajó".
- **Contador de éxitos**: Indicador que muestra cuántas lecturas han sido marcadas como "trabajó".

---

## Requisitos

### Requisito 1 – Configuración del turno

**Historia de usuario:** Como operario, quiero introducir los datos de mi turno (nombre, horas y descansos), para que el sistema pueda generar un horario de lecturas adaptado a mi jornada real.

#### Criterios de aceptación

1. THE Formulario de configuración SHALL mostrar campos para: nombre del trabajador, hora de entrada, hora de salida y número de lecturas (entre 1 y 20).
2. THE Formulario de configuración SHALL permitir añadir una lista de descansos, donde cada descanso tiene una hora de inicio, una hora de fin y una etiqueta opcional.
3. WHEN el usuario intenta generar lecturas y la hora de salida no es posterior a la hora de entrada, THEN THE Formulario de configuración SHALL mostrar un mensaje de error indicando que la hora de salida debe ser posterior a la hora de entrada.
4. WHEN el usuario añade un descanso y la hora de fin del descanso no es posterior a la hora de inicio, THEN THE Formulario de configuración SHALL mostrar un mensaje de error indicando que el fin del descanso debe ser posterior a su inicio.
5. WHEN el usuario intenta generar lecturas y los minutos disponibles fuera de los descansos son menores que el número de lecturas solicitadas, THEN THE Formulario de configuración SHALL mostrar un mensaje de error indicando que no hay suficientes minutos disponibles para el número de lecturas pedidas.
6. WHEN todos los campos del formulario son válidos y el usuario confirma, THEN THE Formulario de configuración SHALL navegar a la vista de resultados manteniendo los datos introducidos en memoria.

---

### Requisito 2 – Generación del horario de lecturas

**Historia de usuario:** Como operario, quiero que el sistema genere automáticamente los momentos de lectura de forma aleatoria dentro de mi turno, para que las lecturas no sean predecibles ni caigan en los descansos.

#### Criterios de aceptación

1. WHEN se solicita la generación de lecturas, THE Planificador SHALL construir el pool de minutos con todos los minutos comprendidos entre la hora de entrada y la hora de salida del turno.
2. WHEN se construye el pool de minutos, THE Planificador SHALL excluir del pool todos los minutos que pertenezcan a cualquier intervalo de descanso configurado.
3. WHEN el pool de minutos está disponible, THE Planificador SHALL aplicar el algoritmo Fisher-Yates para mezclar aleatoriamente el pool.
4. WHEN el pool ha sido mezclado, THE Planificador SHALL seleccionar los primeros N minutos del pool mezclado, donde N es el número de lecturas solicitado.
5. WHEN los N minutos han sido seleccionados, THE Planificador SHALL ordenar los minutos seleccionados en orden ascendente.
6. THE Planificador SHALL representar cada lectura como una cadena de texto con formato hh:mm.

---

### Requisito 3 – Registro de resultados de lecturas

**Historia de usuario:** Como operario, quiero registrar en cada lectura si la máquina funcionó o no, para llevar un seguimiento del desempeño de la máquina durante el turno.

#### Criterios de aceptación

1. THE Vista de resultados SHALL mostrar cada lectura generada en una fila individual con su hora en formato hh:mm.
2. WHEN una lectura no ha sido respondida aún, THE Vista de resultados SHALL mostrar dos botones junto a esa lectura: "Sí" y "No".
3. WHEN el usuario pulsa el botón "Sí" en una lectura, THE Vista de resultados SHALL marcar esa lectura como "trabajó" y ocultar los botones de respuesta para esa fila.
4. WHEN el usuario pulsa el botón "No" en una lectura, THE Vista de resultados SHALL marcar esa lectura como "no trabajó" y ocultar los botones de respuesta para esa fila.
5. THE Vista de resultados SHALL mostrar un contador con el formato "X de N lecturas exitosas", donde X es el número de lecturas marcadas como "trabajó" y N es el total de lecturas generadas.
6. WHEN el estado de una lectura cambia, THE Contador de éxitos SHALL actualizarse inmediatamente para reflejar el nuevo valor de X.

---

### Requisito 4 – Navegación entre vistas

**Historia de usuario:** Como operario, quiero poder navegar entre la configuración y los resultados sin perder los datos introducidos, para poder ajustar parámetros y volver a generar lecturas sin tener que rellenar el formulario desde cero.

#### Criterios de aceptación

1. THE Sistema SHALL presentar dos vistas diferenciadas: "config" (formulario de configuración) y "resultado" (listado de lecturas y registro).
2. WHEN el usuario confirma la configuración con datos válidos, THE Sistema SHALL navegar de la vista "config" a la vista "resultado".
3. THE Vista de resultados SHALL mostrar el nombre del trabajador, el resumen del turno (hora entrada – hora salida) y el resumen de descansos configurados.
4. WHEN el usuario pulsa el botón "Volver a configurar", THE Sistema SHALL navegar de la vista "resultado" a la vista "config" sin borrar los datos previamente introducidos en el formulario.
5. WHILE el usuario está en la vista "config", THE Sistema SHALL mantener en memoria los valores previamente introducidos si el usuario regresó desde la vista "resultado".
