# Tutor IA local: texto y audio sin API de pago

Polyglot ejecuta modelos públicos dentro del navegador mediante Transformers.js y WebAssembly. El celular no depende de una computadora encendida. No usa OpenAI Realtime, claves de API, un servidor de inferencia ni una alternativa automática de pago. La descarga, el almacenamiento, la memoria y la batería sí usan recursos de tu dispositivo y de tu conexión. No se promete compatibilidad ni velocidad en todos los teléfonos.

## Cómo probarlo

1. Abre Alemán → Tutor IA en Chrome actualizado. En celular usa la dirección HTTPS publicada; localhost en la PC funciona para desarrollo.
2. Acepta la descarga y pulsa **Cargar tutor local**. Usa Wi-Fi: chat requiere aproximadamente 550 MB, incluyendo archivos auxiliares y motor. La primera carga puede tardar varios minutos. Puedes cancelarla.
3. Elige una situación. Pulsa **Iniciar conversación** o escribe directamente y envía tu mensaje.
4. Para hablar, pulsa **Preparar dictado local (+50 MB)**. Elige Alemán o Español, graba hasta 30 segundos, detén y pulsa **Transcribir grabación**. Revisa o corrige el borrador antes de enviarlo: nunca se envía automáticamente.
5. Pulsa **Escuchar respuesta** para leer con una voz local del dispositivo. Selecciona el idioma de lectura. Si falta una voz, instala el paquete de voz correspondiente en los ajustes del sistema; no hay sustitución por voz en la nube. La voz está sintetizada, no es la de una persona.
6. Puedes pedir ayuda en español, solicitar una revisión de los turnos recientes y descargar la conversación como texto. Descárgala antes de salir o comenzar otra.

## Modelos y límites

- Chat: `onnx-community/Qwen2.5-0.5B-Instruct`, q8, revisión `cc5cc01a65cc3ff17bdb73a7de33d879f62599b0`. Los pesos ocupan unos 512 MB. Es un modelo pequeño: puede dar respuestas torpes y correcciones equivocadas. El tutor usa el idioma seleccionado: alemán, ruso, francés, italiano o portugués de Brasil, y conserva tres situaciones. Tanto la instrucción de conversación como el idioma de dictado cambian con esa selección. La calidad no está garantizada y puede variar mucho entre idiomas.
- Dictado: `onnx-community/whisper-tiny`, q8, revisión `ff4177021cc41f7db950912b73ea4fdf7d01d8e7`. Pesos principales de unos 41 MB más archivos auxiliares. Puede omitir o inventar palabras, especialmente con silencio o ruido. No evalúa pronunciación.
- Se usa un worker y WASM de un solo hilo, sin exigir WebGPU ni configurar cabeceras de aislamiento. Mensajes de hasta 500 caracteres; el contexto del modelo usa los últimos seis mensajes acotados. La transcripción completa sigue visible en pantalla.
- No hay cobro por tokens ni límite de créditos. Hay límites técnicos: 15 minutos para cargar y 3 minutos por operación. Cancelar termina el worker y libera sus modelos; los archivos completos en caché se pueden reutilizar.
- Al cambiar de sección, ocultar la pestaña o salir se termina el procesamiento y se libera el micrófono. Al regresar a la misma pantalla habrá que cargar los modelos otra vez desde caché. El borrador se conserva en pantalla si falla una respuesta.

## Privacidad y almacenamiento

Los archivos públicos se descargan desde Hugging Face y el motor puede descargarse desde jsDelivr. Estos sitios reciben las solicitudes de descarga, pero la aplicación no les envía la conversación ni las grabaciones. Las voces se filtran con `localService`, sin usar dictado del navegador que pueda enviar audio a un servidor.

Los modelos se almacenan en la caché `polyglot-local-models-v1`. En **Privacidad y almacenamiento → Borrar modelos descargados** puedes eliminarlos con confirmación, sin borrar el progreso de estudio ni otras cachés. El navegador puede desalojar la caché y requerir otra descarga. Cada navegador, dominio y dispositivo tiene sus propios archivos. No se garantiza arrancar toda la aplicación sin conexión: la caché de modelos no sustituye una PWA con soporte offline.

Los mensajes y audios del tutor no se guardan automáticamente ni se incluyen en las copias de progreso. Los archivos de audio temporales se descartan al transcribirlos o salir. La descarga de conversación es voluntaria.

## Desarrollo y publicación

`npm run dev`, `npm run build` y el despliegue estático de Vite en Vercel son suficientes. No hay endpoint `/api/tutor` ni variables de OpenAI. Si configuraste secretos de la versión antigua en Vercel, ya no los usa esta versión y puedes retirarlos de ese proyecto. No se modifican otras integraciones externas.

Las pruebas automáticas de interfaz usan un worker simulado para no descargar modelos en cada ejecución. `npm test` cubre límites de contexto y cancelación; `npm run test:e2e` cubre chat, dictado, borrador, caché y regresiones de estudio.

Validación del 26 de septiembre de 2026: compilación y análisis de código correctos, 27 pruebas unitarias y 28 recorridos de navegador comprobados (incluyendo la repetición de los casos corregidos). Se probó también el build de producción con los modelos reales en Chrome de escritorio: generó respuestas y transcribió un WAV alemán sintético, sin solicitudes externas durante ambas inferencias. El dictado cometió un error de escritura y las respuestas mostraron las limitaciones del modelo pequeño. No se ha probado físicamente en el POCO X5 Pro.

La prueba opcional `node scripts/smoke-local-tutor.mjs` usa Chrome real y modelos reales, con Vite en el puerto 5175. Descarga los modelos en un perfil aislado bajo `node_modules/.cache/tutor-smoke`. Para probar también la transcripción, define `TUTOR_AUDIO_FIXTURE` con la ruta de un WAV de prueba que diga «Ich lerne Deutsch»; se usa el dispositivo de captura simulado de Chrome. No accede al micrófono real del usuario. El script registra texto de prueba y solicitudes externas durante la inferencia. Una prueba en escritorio no demuestra el rendimiento del POCO X5 Pro: la prueba física en ese celular sigue pendiente.

Fuentes: [Transformers.js](https://huggingface.co/docs/transformers.js/en/pipelines), [Qwen ONNX](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct), [Whisper ONNX](https://huggingface.co/onnx-community/whisper-tiny).
