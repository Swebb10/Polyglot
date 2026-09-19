# Tutor IA: activación y límites

La sección **Tutor IA** ofrece alemán inicial en tres situaciones (presentaciones, cafetería y rutina), voz en tiempo real con texto de apoyo, modo solo texto sin solicitar micrófono, ayuda en español y revisión escrita al terminar. Es una integración de OpenAI Realtime sobre WebRTC, no la lectura de voces del sistema. No necesita instalar una voz alemana.

## Activar localmente

1. Necesitas una cuenta de API de OpenAI con facturación y acceso al modelo Realtime. La interfaz no compra créditos ni crea claves. Crea una clave en tu cuenta de API y guárdala localmente; no la envíes por chat.
2. Copia `.env.example` a `.env.local` en la raíz de Polyglot (sin reemplazar un archivo existente). Completa:
   - `OPENAI_API_KEY`: la clave de API.
   - `TUTOR_ACCESS_CODE`: un código privado distinto de la clave, de al menos 24 caracteres aleatorios. Sirve para autorizar tu uso del tutor.
   - `TUTOR_ALLOWED_ORIGINS`: las direcciones exactas desde las que lo abrirás, separadas por comas, sin barra final. El ejemplo incluye `http://127.0.0.1:5173` y `http://localhost:5173`.
   - `OPENAI_REALTIME_MODEL`: `gpt-realtime` por defecto. El modelo debe estar disponible en tu cuenta.
3. Para generar un código privado puedes ejecutar en tu terminal:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(24).toString('base64url'))"
   ```

4. Reinicia `npm run dev`. Vite sirve la interfaz y `/api/tutor` en el mismo puerto. `npm run preview` sirve únicamente el frontend: no incluye el endpoint de desarrollo.
5. Abre **Alemán → Tutor IA**, introduce **el código privado de Polyglot** (no la clave OpenAI), acepta el envío de voz/texto e inicia la conversación. Si el micrófono no está disponible, elige **Solo texto**.

El código de acceso vive en memoria de la pantalla, no en localStorage. Los secretos no usan el prefijo `VITE_`, no se incluyen en el frontend y `.env.local` está ignorado por Git.

## Activar en Vercel

El proyecto incluye la función Node `api/tutor.ts`, que utiliza el mismo manejador probado localmente. Configura las variables anteriores en las variables de entorno de Vercel y despliega los cambios. En `TUTOR_ALLOWED_ORIGINS` usa el dominio HTTPS exacto de tu aplicación; añade dominios de preview explícitamente solo si quieres habilitarlos. Configura Node.js 22.12+ o 24. La clave y el código permanecen en el servidor. No basta con subir solamente `dist`: también debe desplegarse la función API.

## Funcionamiento y privacidad

- El servidor valida el código privado y el origen antes de crear una llamada. Configura el modelo, la situación, el idioma y un máximo de 700 tokens de salida por respuesta.
- El navegador recibe únicamente la respuesta SDP y un permiso firmado para cerrar esa llamada; nunca la clave de OpenAI. Voz y mensajes se envían a OpenAI para generar respuestas y transcripciones. Las transcripciones del micrófono son orientativas y pueden diferir de lo que el modelo oyó.
- La voz del tutor es generada por IA. La aplicación no guarda los audios de esta conversación. Los mensajes y la revisión se mantienen en memoria hasta salir o iniciar otra conversación: usa **Descargar conversación y revisión** para conservarlos.
- Al cambiar de sección, ocultar la pestaña, cerrar la página o finalizar, la aplicación libera las pistas del micrófono, cierra WebRTC e intenta colgar la llamada mediante el permiso firmado. Si el servidor no confirma el cierre, se indica cuando la pantalla sigue abierta. No hay reconexión automática que genere nuevas llamadas.
- La revisión se solicita dentro de la misma conversación en modo texto; no se inventa una revisión cuando falla. Las sugerencias pueden ser incorrectas y no certifican un nivel ni puntúan pronunciación.

## Consumo: alcance real de los controles

La interfaz limita cada sesión a **cinco minutos**: a los 4:30 inicia la revisión, concede hasta 25 segundos para recibirla y cierra la conexión al finalizar. **Finalizar ahora** cierra inmediatamente sin esperar revisión. Evita pulsar Terminar mientras todavía estás hablando para no cortar tu último turno.

El servidor admite como máximo **12 intentos de inicio por hora por proceso activo**. Este contador es una protección básica de uso personal: **no es una cuota distribuida** y puede reiniciarse o multiplicarse al escalar Vercel. El límite de cinco minutos depende del navegador y **no es un tope garantizado de facturación**. Un usuario autorizado con herramientas de desarrollo puede modificar el cliente o su sesión. Revisa el consumo en la cuenta de API; antes de compartir acceso a más personas, añade autenticación por usuario y cuotas persistentes con control de sesiones desde el servidor. No publiques el código privado.

## Validación realizada y pendiente

Las pruebas locales comprueban autorización, origen, límites de solicitudes, redacción de errores, permisos firmados de cierre, eventos de conversación, chat, revisión, temporizador y liberación de recursos, usando un proveedor y transporte simulados. No requieren una clave real ni generan consumo de API.

Una vez configurada una clave, queda hacer una prueba real corta: comprobar que oyes al tutor, te entiende, puedes interrumpirlo, enviar texto, pedir ayuda y terminar con revisión. Probar también en el celular y comprobar el consumo en OpenAI. La calidad de voz, la latencia y la disponibilidad del modelo no se verifican con simulaciones.

Referencias oficiales: [WebRTC](https://developers.openai.com/api/docs/guides/voice-webrtc), [conversaciones Realtime](https://developers.openai.com/api/docs/guides/realtime-conversations), [modelo GPT-Realtime](https://developers.openai.com/api/docs/models/gpt-realtime), [funciones Node de Vercel](https://vercel.com/docs/functions/runtimes/node-js).
