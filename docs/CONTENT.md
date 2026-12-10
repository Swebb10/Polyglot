# Catálogo inicial multilingüe

Los paquetes `essentials-v1` y `essentials-v2` añaden material redactado para practicar situaciones cotidianas. No representa un curso completo ni acredita un nivel.

| Idioma              | Biblioteca (frases / palabras) | Diálogos | Escuchas | Mi vida |
| ------------------- | ------------------------------ | -------- | -------- | ------- |
| Alemán              | 90 / 35                        | 7        | 7        | 8       |
| Ruso                | 70 / 35                        | 4        | 4        | 5       |
| Francés             | 70 / 35                        | 4        | 4        | 5       |
| Italiano            | 70 / 35                        | 4        | 4        | 5       |
| Portugués de Brasil | 70 / 35                        | 4        | 4        | 5       |
| Catalán             | 20 / 10                        | 0        | 0        | 0       |
| Chino mandarín      | 20 / 10                        | 0        | 0        | 0       |

Las cantidades de alemán, ruso, francés, italiano y portugués reflejan lo nuevo que se añade al paquete. Catalán y mandarín reciben una colección inicial de 20 frases y 10 palabras cada uno. Se conservan las 20 frases anteriores de alemán. Las entradas personales se añaden a estas cantidades.

## Organización

- `src/contentCatalog.ts`: cada fila tiene una clave estable, traducción española y texto en el orden alemán, ruso, francés, italiano, portugués de Brasil, catalán y mandarín. Incluye saludos, presentaciones, aprendizaje, rutina, ocio, comida, compras, viajes y tiempo atmosférico.
- `src/contentExercises.ts`: diálogos de hotel, mercado, planes y direcciones; escuchas sobre una clase, comida, lluvia y un bolso perdido; cinco retos personales por idioma. Las escuchas tienen tres preguntas con una respuesta correcta, explicación y referencia a la intervención que sirve de evidencia.
- Pronunciación utiliza la biblioteca ampliada y los textos de Mi vida. Estudio y repasos utilizan el mismo calendario que antes. Mi progreso calcula evidencias reales; añadir material no marca ejercicios como completados.
- El tutor usa el idioma seleccionado y conserva sus tres situaciones. Las respuestas son generadas y su calidad depende del modelo local; el catálogo no se genera durante el uso.

Las traducciones buscan equivalencias naturales. Los ejemplos usan convenciones como amigo en masculino y `obrigado`; el contexto indica variantes cuando corresponden. Las palabras con artículo facilitan aprender el género, pero no son una tabla completa de plurales, flexiones o conjugaciones. Las voces dependen del sistema del dispositivo.

## Guardado y futuras ampliaciones

`parseState` añade el paquete a las colecciones antiguas por ID, conserva ediciones y entradas archivadas y mantiene el calendario y la cola activa. El marcador `contentPacks` evita añadirlo repetidamente. La siguiente escritura normal guarda también la ampliación; no es necesario reiniciar ni borrar el progreso. Una colección que superaría el límite existente de 10 000 entradas se conserva sin ampliar.

No cambies ni reutilices IDs publicados: los repasos y borradores los referencian. Para otro lote de biblioteca, crea una nueva versión de paquete y su migración. Corrige un ejercicio publicado con cuidado: cambiar el orden de sus líneas o respuestas puede invalidar borradores guardados. Las correcciones a textos de biblioteca ya guardados no deben sobrescribir las ediciones del usuario.

Ejecuta las pruebas de contenido, persistencia y navegador tras modificar el catálogo. Las comprobaciones automáticas validan estructura, separación por idioma, referencias, migración y flujos; no sustituyen una revisión lingüística por hablantes competentes.
