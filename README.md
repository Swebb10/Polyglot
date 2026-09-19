# Polyglot

Aplicación personal para aprender idiomas con frases contextualizadas, recuperación activa y repetición espaciada. Primera entrega funcional: alemán, sesiones reanudables y progreso local.

## Abrir y ejecutar

Abre esta carpeta (`outputs/polyglot`) como proyecto en VS Code. Necesitas Node.js 22.12+ o 24 y npm. La instalación inicial ya está hecha en esta computadora.

```powershell
npm.cmd install
npm.cmd run dev
```

Abre **http://127.0.0.1:5173/**. Para detener el servidor, presiona Ctrl+C en su terminal. En macOS/Linux puedes usar `npm` en lugar de `npm.cmd`.

El puerto es fijo y `strictPort` evita cambiarlo silenciosamente. Utiliza siempre el mismo navegador, perfil y dirección: `localhost` y `127.0.0.1` tienen almacenamientos diferentes. Si el puerto está ocupado por esta aplicación, abre la dirección existente.

## Tu primera sesión

1. Deja seleccionado Alemán y pulsa **Empezar sesión**.
2. Si es nueva, primero aparece **Aprender**: lee la frase y la traducción, escucha el audio y consulta el contexto. Pulsa **Intentar recordarla** para pasar a recuperación activa. Puedes escribir tu respuesta opcionalmente.
3. Pulsa **Mostrar respuesta** y compárala. La aplicación no corrige automáticamente el texto.
4. Califica tu recuerdo con Otra vez, Difícil, Bien o Fácil. Verás el intervalo previsto antes de elegir.
5. Cada respuesta guarda el repaso y el avance de la sesión en una sola escritura. Puedes cerrar la pestaña y volver: pulsa **Continuar sesión**.
6. En **Biblioteca** puedes buscar, añadir, editar y eliminar frases. La edición conserva sus repasos. Eliminar pide confirmación: oculta la frase y la retira de las sesiones, conservando su historial.
7. En **Mi progreso** encontrarás actividad semanal, historial, frases estudiadas y racha por idioma.

Cada sesión admite hasta 20 frases en total y prioriza hasta 15 repasos vencidos. **Ajustar mi ritmo** configura entre 0 y 20 frases nuevas por día y por idioma; el valor inicial es 5. Una frase cuenta al pulsar **Intentar recordarla** por primera vez, incluso si pausas antes de calificar. Las ya presentadas pueden retomarse sin consumir otro cupo. El límite se renueva a medianoche local y no se reinicia al abrir otra sesión, recargar o eliminar una frase. El valor 0 deja únicamente repasos y frases ya presentadas. Guardar el ritmo cierra la cola actual, conservando el progreso.

Las frases calificadas como Otra vez vuelven a estar disponibles cuando vence su intervalo; no se repiten inmediatamente en la misma sesión. Puedes hacer otra sesión después. La interfaz actualiza los pendientes cada 30 segundos.

**Cerrar sesión de estudio** descarta únicamente la cola pendiente; conserva todas las respuestas ya guardadas. **Pausar** conserva también la cola. Para cambiar de idioma durante una sesión, primero termina o cierra la sesión de estudio.

## Qué incluye

### Diálogos con traducción bidireccional

En **Diálogos** encontrarás tres conversaciones iniciales de alemán: presentaciones, cafetería y rutina diaria. El ciclo es independiente de los repasos de frases:

1. Lee el diálogo, escucha cada intervención y consulta la traducción de referencia cuando la necesites.
2. Escribe tu propia traducción al español. Cada cambio guarda el borrador automáticamente.
3. Guarda la traducción completa. La reconstrucción se habilita **24 horas después**, con fecha y hora visibles. No hace falta dejar abierta la aplicación.
4. Regresa a **Diálogos → Continuar diálogo**. Reconstruye el alemán a partir de tu español, sin texto original ni audio. Puedes escribir «…» en los huecos que no recuerdes.
5. Compara tu versión con el original, anota dudas y completa el ciclo. No hay corrección automática: distintas formulaciones pueden ser válidas.

Los borradores, la fecha de regreso, tus notas y los ciclos completados se incluyen en la exportación JSON. Las copias anteriores siguen siendo compatibles y comienzan sin progreso de diálogos. Este módulo no modifica el calendario FSRS ni cuenta como una sesión de tarjetas; su contador de completados aparece en Diálogos. Los demás idiomas muestran un aviso mientras no tengan contenido.

La lectura usa las mismas voces del navegador/sistema que las frases. Los diálogos están incluidos en el código con IDs estables y un idioma asociado, para ampliar el catálogo posteriormente. La espera usa el reloj del dispositivo; no envía notificaciones ni requiere un servidor.

### Escucha con una tarea concreta

En **Escucha** hay tres conversaciones nuevas de alemán, distintas de los diálogos de traducción. Primero escuchas sin transcripción y eliges la idea general; después vuelves a escuchar para responder dos preguntas sobre detalles. Al comprobar las respuestas, aparecen el resultado, las explicaciones y un botón para abrir la transcripción con traducciones desplegables. Puedes escuchar las pistas y cada intervención por separado, a velocidad normal o lenta, y detener la reproducción. El audio se cancela al salir de la práctica.

Las respuestas se guardan al elegirlas. El resultado queda fijo al comprobarlas, y puedes conservar notas y consultar la práctica completada. El contador corresponde a estas preguntas, no a una estimación de nivel. Usa las voces sintéticas del dispositivo y muestra ayuda si falta la voz; no son grabaciones de hablantes. Los datos de escucha se incluyen en las copias JSON, conservando compatibilidad con copias antiguas. Su progreso es independiente de los diálogos de traducción y del calendario de tarjetas.

### Grabarte y comparar tu pronunciación

En **Pronunciación** puedes elegir una frase de tu biblioteca, escuchar el modelo con la voz sintética del dispositivo y grabar tu propio intento. Se solicita acceso al micrófono únicamente al pulsar **Grabar mi voz**. Cada intento dura como máximo 60 segundos; al detenerlo o salir de la sección se libera el micrófono. Se necesita HTTPS (como en Vercel) o localhost y un navegador compatible con grabación de audio.

Reproduce tu intento y el modelo, observa sonidos, pausas y entonación, escribe una nota y pulsa **Guardar grabación**. Puedes guardar varios intentos, consultarlos después, descargarlos individualmente y eliminarlos con confirmación. El texto original de cada intento queda asociado al audio aunque luego edites o borres la frase. Se muestran únicamente las grabaciones del idioma seleccionado. No se puntúa automáticamente la pronunciación.

Los audios se almacenan en **IndexedDB**, separados del progreso de tarjetas. **No se incluyen en la exportación JSON ni se sincronizan entre dispositivos**; usa **Descargar audio** para conservarlos fuera del navegador. Restaurar una copia JSON no elimina ni restaura grabaciones. Borrar los datos del sitio puede eliminarlas. Un intento sin guardar se pierde al salir; si falla el guardado, permanece disponible para descargar o reintentar. El formato del archivo depende de los formatos de grabación que admita el navegador.

### Funciones generales

En **Mi vida** hay tres prácticas iniciales de alemán: aprendizaje, rutina y aficiones. Cada práctica parte de una estructura, propone tres respuestas propias con pistas y ejemplos desplegables, y termina con un pequeño texto personal. Las ayudas se pueden consultar, pero no se copian automáticamente a tus respuestas. Puedes usar datos reales o inventados.

Antes de completar el reto, indica que intentaste decirlo en voz alta. Esto registra una autoevaluación, no una comprobación automática ni una corrección del texto. Puedes revisar tu texto después; al editarlo se reinicia la confirmación oral. Los borradores, notas y fechas se guardan con el progreso y se incluyen en las copias JSON, compatibles con versiones anteriores. El botón **Grabar este texto en Pronunciación** abre el grabador con tu producción personal; el modelo sintético la leerá tal como la escribiste, sin corregirla. Para volver a grabarla tras una recarga, abre el texto desde Mi vida. Los audios conservan su almacenamiento y descarga independientes.

- React + Vite + TypeScript; interfaz en español y diseño adaptable.
- 20 frases iniciales de alemán, con traducción, tema y contexto.
- Motor FSRS mediante `ts-fsrs`, con retención objetivo 0.9 e intervalos sin aleatoriedad.
- Colecciones separadas para alemán, ruso, francés, portugués de Brasil e italiano. Los otros cuatro idiomas empiezan vacíos y admiten frases personales.
- Progreso, fechas de repaso, registros y sesión guardados en `localStorage`.
- Exportación e importación de copias JSON, con validación de estructura y confirmación antes de reemplazar datos.
- Lectura de frases mediante las voces del navegador/sistema cuando hay una voz compatible instalada.
- Tipografías incluidas en el proyecto: no se descargan de Google Fonts al abrir la aplicación.

## Dónde se guarda el progreso

En **Mi progreso → Tu práctica por habilidades** se agrupan las evidencias del idioma seleccionado: tarjetas estudiadas y respuestas autovaloradas, diálogos completos y pendientes, resultados de escuchas comprobadas, grabaciones conservadas y textos personales con práctica oral declarada. Puedes desplegar los ejercicios completados y navegar a cada módulo. Los valores se calculan a partir de los datos existentes; no requieren comenzar de nuevo ni cambiar las copias JSON. Las grabaciones se consultan en su almacén local independiente; si no puede leerse, se muestra un error en lugar de un cero. El gráfico semanal y la racha siguen representando exclusivamente repasos de tarjetas. No se asignan porcentajes de dominio ni niveles de idioma.

La clave es `polyglot.state.v1`. Los datos permanecen en este navegador y perfil, incluso al cerrar la pestaña o reiniciar el servidor. **No se sincronizan entre dispositivos**. Borrar datos del navegador o usar modo privado puede eliminarlos. Exporta una copia periódica con **Exportar mi progreso**; puedes restaurarla en otro navegador.

Si el almacenamiento está lleno o bloqueado, se muestra un error y el cambio no se presenta como guardado. Si los datos existentes no se pueden leer, la aplicación evita sobrescribirlos automáticamente, permite exportar el contenido original y restaurar una copia válida mediante confirmación.

Los cambios de otras pestañas se sincronizan mediante eventos de almacenamiento. Se comprueba una revisión antes de guardar para detectar escrituras desactualizadas; para estudiar, utiliza una sola pestaña a la vez. Esto no sustituye las transacciones de un backend.

## Comprobaciones

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd run test:e2e
```

Las pruebas de navegador utilizan Google Chrome instalado, contextos aislados y su propio servidor en el puerto 5175; no modifican tu progreso personal ni reutilizan servidores de otros proyectos. Para otra computadora, instala Chrome o adapta `channel` en `playwright.config.ts`. En CI también hay que disponer del navegador.

Si el cierre automático del servidor de pruebas se queda esperando en Windows, puedes iniciar Vite explícitamente en el puerto 5175 y ejecutar las pruebas con `$env:POLYGLOT_TEST_EXTERNAL_SERVER='1'`. En ese modo debes detener ese servidor al terminar; úsalo únicamente con una instancia de este proyecto dedicada a las pruebas.

Si otro proyecto ocupa el 5173, puedes abrir una vista temporal con `npm.cmd run dev -- --port 5174`. El progreso original sigue asociado al 5173 y no aparecerá automáticamente en el 5174. Para continuar con él, vuelve a ejecutar Polyglot en el puerto original cuando quede libre, o restaura una copia exportada en la vista temporal.

`npm run preview` sirve el build en http://127.0.0.1:4173/. Al ser otro puerto, tendrá un almacén de progreso distinto; usa una copia exportada si quieres transferirlo.

## Organización

```text
src/
  data.ts          Idiomas y colección inicial de alemán
  engine.ts        Esquemas, FSRS, sesiones, racha y adaptador local
  App.tsx          Vistas y flujos de interacción
  App.css          Diseño adaptable
  main.tsx         Entrada de React y fuentes locales
tests/
  engine.test.ts   Calendario de repasos, guardado y validación
  e2e/app.spec.ts  Recorridos reales en Chrome
docs/
  MVP.md           Alcance, decisiones y evolución prevista
vercel.json        Configuración de build para Vercel
```

## Tutor IA (requiere configuración)

Incluye voz en tiempo real con texto de apoyo, modo solo texto, ayuda en español y revisión final en alemán inicial. Para activarlo, sigue [la guía Tutor IA](docs/TUTOR_IA.md) y completa `.env.local` o las variables del servidor en Vercel. **La conversación real requiere una clave de API, acceso al modelo y facturación.** No escribas tu clave OpenAI en la aplicación. El campo de acceso usa un código privado distinto. Los límites de la interfaz no representan un presupuesto garantizado de API; la guía detalla los controles y sus límites.

## Firebase y Vercel

Las actividades locales no necesitan cuentas ni claves. El Tutor IA requiere la configuración anterior. **Firebase todavía no está conectado.** Los cambios locales deben subirse al repositorio conectado a Vercel para actualizar la versión publicada.

Para publicar en Vercel, importa el repositorio o esta carpeta, selecciona Vite, comando `npm run build` y salida `dist`. `vercel.json` incluye esos valores. El progreso local no se transfiere automáticamente al dominio publicado; usa exportar/restaurar.

La siguiente etapa puede reemplazar el adaptador local por persistencia asíncrona en Firestore, añadir Firebase Authentication y reglas de acceso por usuario. También requiere definir resolución de conflictos y migración de los datos locales. No basta con añadir las claves de Firebase.

## Límites de esta entrega

- Es una colección inicial para practicar, no un curso completo A1–C2. Las métricas no certifican dominio lingüístico.
- La calificación de tarjetas es manual. El Tutor IA ofrece transcripción y sugerencias al activarlo; no se evalúa automáticamente la pronunciación.
- El audio depende de las voces que expone el navegador; la app espera su carga asíncrona, prioriza la variante regional y muestra ayuda de instalación cuando no hay una compatible. En Windows: Configuración → Hora e idioma → Voz → Administrar voces → Agregar voces. Instala alemán, francés, portugués (Brasil) e italiano si faltan. Después, vuelve a comprobar desde el aviso; puede ser necesario reiniciar el navegador. No hay archivos de audio grabados ni servicio de síntesis propio.
- La respuesta escrita antes de calificar es un borrador temporal; se conservan las respuestas calificadas y la posición de la sesión.
- No es una PWA: para abrirla localmente, el servidor debe estar en ejecución.
- La eliminación conserva internamente el historial; no borra permanentemente los datos de esa frase.

Referencias técnicas: [Vite](https://vite.dev/guide/) · [TS-FSRS](https://open-spaced-repetition.github.io/ts-fsrs/).
