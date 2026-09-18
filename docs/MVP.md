# MVP y arquitectura

## Objetivo de esta entrega

Sebastian puede estudiar frases en alemán, registrar cómo las recuerda, cerrar la aplicación y volver con su progreso conservado. El contenido y los datos están organizados por idioma desde el principio.

## Alcance acordado

| Área         | Resultado verificable                                                                         |
| ------------ | --------------------------------------------------------------------------------------------- |
| Hoy          | Muestra repasos pendientes, frases estudiadas, racha y acceso a la sesión.                    |
| Biblioteca   | Permite buscar por frase, traducción o tema, consultar contexto y añadir frases.              |
| Sesión       | Presenta español → alemán, revela la respuesta y registra autoevaluación.                     |
| Repasos      | FSRS calcula la siguiente fecha a partir del estado de la tarjeta y la calificación.          |
| Persistencia | Cada calificación guarda tarjeta, registro y posición de la sesión conjuntamente.             |
| Progreso     | Actividad e historial reales; no hay cifras simuladas ni niveles estimados.                   |
| Idiomas      | Alemán incluye contenido; ruso, francés, portugués BR e italiano admiten colecciones propias. |
| Respaldo     | Exportación JSON, importación validada y reemplazo con confirmación.                          |

## Decisiones

**Cliente primero.** React + Vite + TypeScript. El recorrido inicial no requiere identidad ni datos remotos, por lo que empieza con almacenamiento local. Es una decisión de alcance, no una sincronización offline de Firebase.

**Motor independiente de la interfaz.** `engine.ts` expone funciones puras para construir la cola, registrar respuestas y calcular métricas, y concentra el adaptador de almacenamiento en `repository`. Las vistas no calculan intervalos de memoria.

**Una tarjeta de producción por frase.** En esta versión, cada frase genera una tarjeta español → idioma objetivo. Al añadir ejercicios inversos, dictados o comprensión, la clave de tarjeta deberá incluir el tipo de ejercicio para no mezclar historiales de habilidades distintas.

**FSRS real.** Se utiliza `ts-fsrs` en lugar de intervalos manuales. Retención objetivo: 90 %. Calificaciones: Again, Hard, Good, Easy. Cada sesión prioriza hasta 15 vencidas y admite hasta 20 frases en total. Las frases nuevas respetan un límite diario configurable por idioma (0–20, inicialmente 5). El aprendizaje guiado precede a la primera calificación.

**Compatibilidad y gestión.** Las preferencias, las fechas de primera presentación y el indicador de archivado tienen valores predeterminados al cargar estados anteriores. Se conservan tarjetas, sesiones, registros y frases. Los registros anteriores permiten deducir cuántas frases nuevas se estudiaron hoy. Editar mantiene el estado FSRS; eliminar archiva la frase y actualiza la cola pendiente sin borrar el historial ni liberar cupo diario.

**Fechas y versiones.** Las fechas se serializan en ISO UTC y se reconstruyen como `Date` para FSRS. La actividad diaria utiliza la fecha local del dispositivo. El estado tiene versión de formato y revisión de escritura. Zod valida datos al guardar, cargar e importar.

**Contenido por idioma.** `languageId` acompaña frases, registros y sesiones. No hay colecciones de código separadas por idioma. Al necesitar género, casos, aspecto o acentuación, se añadirán campos tipados al contenido; esta entrega no inventa metadatos que todavía no utiliza.

**Persistencia comprensible.** Se indica que el progreso es local. No se presenta una escritura fallida como exitosa. Los datos ilegibles no se reemplazan automáticamente. La importación es una sustitución explícita, no una mezcla implícita.

## Evolución prevista

1. Usar la app con alemán y ajustar ritmo, claridad de las tarjetas y contenido.
2. Ampliar el contenido contextualizado y añadir un pequeño paquete revisado de ruso. La edición, eliminación y configuración del límite diario ya están implementadas.
3. Incorporar Firebase Authentication y Firestore con reglas por usuario, transacciones de revisión y migración explícita desde la copia local.
4. Publicar en Vercel y comprobar el flujo en el dominio definitivo.
5. Añadir input graduado y nuevos tipos de ejercicios con tarjetas e historial independientes.
6. Evaluar voz e IA después de definir presupuesto, proveedor y validación de calidad.

La integración remota requerirá convertir `repository` en un contrato asíncrono y gestionar carga, autenticación, errores de red y conflictos. El almacenamiento de producción debería usar documentos por usuario/frase/tarjeta/registro, no reescribir todo el historial en un solo documento.

## Fuera del MVP

Conversación con IA, corrección automática, evaluación de pronunciación, detección adaptativa de puntos débiles, curso completo, pagos, certificaciones y sincronización multiusuario.
