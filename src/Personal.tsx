import { useState } from 'react'
import { ArrowLeft, Mic } from 'lucide-react'
import type { AppState, Phrase } from './engine'
import {
  advancePersonal,
  newPersonalProgress,
  personalLessons,
  type PersonalProgress,
} from './personalEngine'
import './Dialogues.css'
import { languages } from './data'

export function Personal({
  state,
  commit,
  onRecord,
}: {
  state: AppState
  commit: (next: AppState) => boolean
  onRecord: (phrase: Phrase) => void
}) {
  const [selected, setSelected] = useState<string | null>(null)
  const languageName = languages
    .find((language) => language.id === state.languageId)!
    .name.toLowerCase()
  const lessons = personalLessons.filter((lesson) => lesson.languageId === state.languageId)
  const lesson = lessons.find((item) => item.id === selected)
  const save = (id: string, progress: PersonalProgress) =>
    commit({ ...state, personal: { ...state.personal, [id]: progress } })
  if (!lesson)
    return (
      <section className="dialogues">
        <div className="dialogue-intro">
          <span className="eyebrow">DEL EJEMPLO A TU VIDA</span>
          <h2>Haz tuyas las estructuras</h2>
          <p>
            Parte de una frase, cambia sus detalles y úsala para contar algo sobre ti. Después,
            prueba a decirlo en voz alta sin leer. Puedes usar datos reales o inventados.
          </p>
          <p className="dialogue-muted">
            {lessons.filter((item) => state.personal[item.id]?.stage === 'completed').length} de{' '}
            {lessons.length} prácticas completadas · Borradores incluidos en tu copia de progreso.
          </p>
        </div>
        {!lessons.length && (
          <div className="dialogue-panel">
            <h2>Próximamente en este idioma</h2>
            <p>No hay prácticas disponibles en este idioma.</p>
          </div>
        )}
        <div className="dialogue-grid">
          {lessons.map((item) => {
            const progress = state.personal[item.id]
            return (
              <article className="dialogue-panel" key={item.id}>
                <span className="eyebrow">INICIAL · 3 PASOS Y UN RETO ORAL</span>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                <button
                  className="secondary"
                  onClick={() => {
                    if (progress || save(item.id, newPersonalProgress(item))) setSelected(item.id)
                  }}
                >
                  {progress?.stage === 'completed'
                    ? 'Ver mi texto'
                    : progress
                      ? 'Continuar práctica'
                      : 'Empezar práctica'}
                </button>
              </article>
            )
          })}
        </div>
      </section>
    )
  const progress = state.personal[lesson.id] ?? newPersonalProgress(lesson)
  return (
    <section className="dialogues dialogue-workspace">
      <button className="text-button" onClick={() => setSelected(null)}>
        <ArrowLeft size={17} /> Todas mis prácticas
      </button>
      <div className="dialogue-intro">
        <span className="eyebrow">
          {progress.stage === 'guided'
            ? '1. TRANSFORMA LA ESTRUCTURA'
            : progress.stage === 'personal'
              ? '2. ÚSALA A TU MANERA'
              : 'PRÁCTICA COMPLETADA'}
        </span>
        <h2>{lesson.title}</h2>
      </div>
      {progress.stage === 'guided' ? (
        <>
          <div className="dialogue-panel">
            <span className="dialogue-caption">Frase de partida</span>
            <h3 lang={lesson.languageId} className="dialogue-original">
              {lesson.model}
            </h3>
            <p>{lesson.translation}</p>
            <p>{lesson.pattern}</p>
          </div>
          <div className="dialogue-lines">
            {lesson.tasks.map((task, index) => (
              <article className="dialogue-panel" key={index}>
                <label>
                  {index + 1}. {task.prompt}
                  <textarea
                    lang={lesson.languageId}
                    rows={3}
                    maxLength={500}
                    value={progress.answers[index]}
                    onChange={(event) =>
                      save(lesson.id, {
                        ...progress,
                        answers: progress.answers.map((text, i) =>
                          i === index ? event.target.value : text,
                        ),
                      })
                    }
                  />
                </label>
                <details>
                  <summary>Necesito una pista</summary>
                  <p lang={task.hintLanguage ?? lesson.languageId}>{task.hint}</p>
                </details>
                <details>
                  <summary>Ver un ejemplo</summary>
                  <p lang={lesson.languageId}>{task.example}</p>
                  <p>{task.meaning}</p>
                  <p className="dialogue-muted">
                    Es una posibilidad. Adáptala a lo que tú quieras contar.
                  </p>
                </details>
              </article>
            ))}
          </div>
          <div className="dialogue-actions">
            <button
              className="primary"
              disabled={!progress.answers.every((text) => text.trim())}
              onClick={() => save(lesson.id, advancePersonal(progress))}
            >
              Pasar a mi reto personal
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="dialogue-panel">
            <h3>Tu reto</h3>
            <p>{lesson.challenge}</p>
            {progress.stage === 'personal' ? (
              <>
                <details>
                  <summary>Consultar mis respuestas y la estructura</summary>
                  <p>{lesson.pattern}</p>
                  {progress.answers.map((answer, index) => (
                    <p className="dialogue-answer" lang={lesson.languageId} key={index}>
                      {answer}
                    </p>
                  ))}
                </details>
                <label>
                  Mi texto en {languageName}
                  <textarea
                    lang={lesson.languageId}
                    maxLength={500}
                    rows={5}
                    value={progress.text}
                    onChange={(event) =>
                      save(lesson.id, { ...progress, text: event.target.value, spoken: false })
                    }
                  />
                </label>
                <p>
                  Ahora aparta la mirada del texto e intenta decirlo. Puedes volver a consultarlo si
                  te bloqueas.
                </p>
                <label style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <input
                    type="checkbox"
                    style={{ width: 18, height: 18 }}
                    checked={progress.spoken}
                    disabled={!progress.text.trim()}
                    onChange={(event) =>
                      save(lesson.id, { ...progress, spoken: event.target.checked })
                    }
                  />
                  Lo intenté en voz alta
                </label>
                <aside className="dialogue-tip">{lesson.review}</aside>
                <label>
                  Mis dudas y próximos pasos
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={progress.notes}
                    onChange={(event) =>
                      save(lesson.id, { ...progress, notes: event.target.value })
                    }
                  />
                </label>
                <div className="dialogue-actions">
                  <button
                    className="primary"
                    disabled={!progress.text.trim() || !progress.spoken}
                    onClick={() => save(lesson.id, advancePersonal(progress))}
                  >
                    Completar práctica personal
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="dialogue-answer" lang={lesson.languageId}>
                  {progress.text}
                </p>
                {progress.notes && <p className="dialogue-answer">{progress.notes}</p>}
                <p className="dialogue-muted">
                  Completada el{' '}
                  {new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(
                    new Date(progress.completedAt!),
                  )}{' '}
                  · Indicada por ti como practicada en voz alta.
                </p>
                <button
                  className="secondary"
                  onClick={() =>
                    save(lesson.id, {
                      ...progress,
                      stage: 'personal',
                      spoken: false,
                      completedAt: null,
                    })
                  }
                >
                  Revisar mi texto
                </button>
              </>
            )}
          </div>
          {progress.text.trim() && (
            <div className="dialogue-actions">
              <button
                className="secondary"
                onClick={() =>
                  onRecord({
                    id: `personal-${lesson.id}`,
                    languageId: lesson.languageId,
                    text: progress.text.trim(),
                    translation: 'Texto personal sin corrección automática.',
                    context: 'Producción personal',
                    tags: [],
                    source: 'personal',
                    archived: false,
                    createdAt: new Date().toISOString(),
                  })
                }
              >
                <Mic size={17} /> Grabar este texto en Pronunciación
              </button>
            </div>
          )}
        </>
      )}
      <p className="dialogue-muted">
        Tus respuestas se guardan al escribir. No hay corrección automática: completar la actividad
        registra tu práctica, no certifica que el texto sea correcto.
      </p>
    </section>
  )
}
