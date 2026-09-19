import { useEffect, useState } from 'react'
import { BookOpen, Headphones, MessagesSquare, Mic, UserRound } from 'lucide-react'
import type { AppState } from './engine'
import { recordingStore, type VoiceRecording } from './recordings'
import { skillProgress } from './skillMetrics'
import './SkillProgress.css'

type Destination = 'library' | 'dialogues' | 'listening' | 'pronunciation' | 'personal'
const dateLabel = (date: string) =>
  new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(new Date(date))
export function SkillProgress({
  state,
  clock,
  navigate,
}: {
  state: AppState
  clock: number
  navigate: (destination: Destination) => void
}) {
  const [audio, setAudio] = useState<{
    status: 'loading' | 'ready' | 'error'
    records: VoiceRecording[]
  }>({ status: 'loading', records: [] })
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let alive = true
    recordingStore
      .list(state.languageId)
      .then((records) => {
        if (alive) setAudio({ status: 'ready', records })
      })
      .catch(() => {
        if (alive) setAudio({ status: 'error', records: [] })
      })
    return () => {
      alive = false
    }
  }, [state.languageId, retry])
  const progress = skillProgress(state, audio.records, clock)
  return (
    <section className="skill-progress" aria-label="Progreso por habilidades">
      <h2>Tu práctica por habilidades</h2>
      <p>
        Estas evidencias muestran lo que has trabajado en este idioma. Los contadores registran
        práctica; no son una nota de dominio ni un nivel certificado.
      </p>
      <div className="skill-grid">
        <article className="skill-card">
          <BookOpen aria-hidden="true" />
          <h3>Memoria y vocabulario</h3>
          <p className="skill-number">
            {progress.memory.studied} <span>frases estudiadas</span>
          </p>
          <p>{progress.memory.reviews} respuestas de tarjetas registradas.</p>
          <p className="skill-note">
            En {progress.memory.recalled} elegiste Bien o Fácil según tu recuerdo. Las frases
            estudiadas cuentan las que siguen en tu biblioteca.
          </p>
          <button className="text-button" onClick={() => navigate('library')}>
            Ver mis frases
          </button>
        </article>
        <article className="skill-card">
          <MessagesSquare aria-hidden="true" />
          <h3>Comprensión y reconstrucción</h3>
          <p className="skill-number">
            {progress.dialogues.completed} / {progress.dialogues.total}{' '}
            <span>diálogos completados</span>
          </p>
          <p>
            {progress.dialogues.pending} en curso · {progress.dialogues.ready} listos para
            reconstruir.
          </p>
          <p className="skill-note">
            Ciclos de traducción de ida y vuelta, con comparación personal del resultado.
          </p>
          {progress.dialogues.evidence.length > 0 && (
            <details>
              <summary>Ver diálogos completados</summary>
              <ul>
                {progress.dialogues.evidence.map((item) => (
                  <li key={item.title}>
                    {item.title}
                    <small>{dateLabel(item.date)}</small>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {!progress.dialogues.total && (
            <p className="skill-note">Aún no hay diálogos en este idioma.</p>
          )}
          <button className="text-button" onClick={() => navigate('dialogues')}>
            Ir a Diálogos
          </button>
        </article>
        <article className="skill-card">
          <Headphones aria-hidden="true" />
          <h3>Comprensión auditiva</h3>
          <p className="skill-number">
            {progress.listening.completed} / {progress.listening.total}{' '}
            <span>escuchas completadas</span>
          </p>
          <p>
            {progress.listening.questions
              ? `${progress.listening.correct} de ${progress.listening.questions} respuestas correctas en prácticas comprobadas.`
              : 'Todavía no has comprobado respuestas de escucha.'}
          </p>
          <p className="skill-note">
            Preguntas contestadas antes de abrir la transcripción. Se permite repetir el audio; no
            medimos comprensión de audios nuevos ni número de escuchas.
          </p>
          {progress.listening.evidence.length > 0 && (
            <details>
              <summary>Ver resultados de escucha</summary>
              <ul>
                {progress.listening.evidence.map((item) => (
                  <li key={item.title}>
                    {item.title}: {item.correct} / {item.total}
                  </li>
                ))}
              </ul>
            </details>
          )}
          {!progress.listening.total && (
            <p className="skill-note">Aún no hay escuchas en este idioma.</p>
          )}
          <button className="text-button" onClick={() => navigate('listening')}>
            Ir a Escucha
          </button>
        </article>
        <article className="skill-card">
          <Mic aria-hidden="true" />
          <h3>Pronunciación</h3>
          {audio.status === 'loading' ? (
            <p role="status">Cargando tus grabaciones…</p>
          ) : audio.status === 'error' ? (
            <div>
              <p role="alert">
                No se pudieron consultar las grabaciones. Su cantidad no está disponible.
              </p>
              <button className="text-button" onClick={() => setRetry((value) => value + 1)}>
                Reintentar grabaciones
              </button>
            </div>
          ) : (
            <>
              <p className="skill-number">
                {progress.pronunciation.recordings} <span>grabaciones guardadas</span>
              </p>
              <p>{progress.pronunciation.phrases} textos distintos practicados.</p>
              {progress.pronunciation.evidence.length > 0 && (
                <details>
                  <summary>Ver últimas grabaciones</summary>
                  <ul>
                    {progress.pronunciation.evidence.map((item, index) => (
                      <li key={index}>
                        {item.title}
                        <small>{dateLabel(item.date)}</small>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </>
          )}
          <p className="skill-note">
            Audios conservados en este navegador. El contador cambia si los borras; no evalúa la
            calidad de tu pronunciación.
          </p>
          <button className="text-button" onClick={() => navigate('pronunciation')}>
            Ir a Pronunciación
          </button>
        </article>
        <article className="skill-card">
          <UserRound aria-hidden="true" />
          <h3>Expresión personal</h3>
          <p className="skill-number">
            {progress.personal.completed} / {progress.personal.total} <span>retos completados</span>
          </p>
          <p>
            {progress.personal.texts} textos propios · {progress.personal.spoken} intentos orales
            indicados por ti.
          </p>
          <p className="skill-note">
            Producciones de Mi vida, sin corrección automática. Revisar un texto lo devuelve a
            práctica en curso.
          </p>
          {progress.personal.evidence.length > 0 && (
            <details>
              <summary>Ver retos completados</summary>
              <ul>
                {progress.personal.evidence.map((item) => (
                  <li key={item.title}>
                    {item.title}
                    <small>{dateLabel(item.date)}</small>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {!progress.personal.total && (
            <p className="skill-note">Aún no hay retos en este idioma.</p>
          )}
          <button className="text-button" onClick={() => navigate('personal')}>
            Ir a Mi vida
          </button>
        </article>
      </div>
    </section>
  )
}
