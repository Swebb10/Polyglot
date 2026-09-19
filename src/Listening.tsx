import { useState } from 'react'
import { ArrowLeft, Headphones, Square, Volume2 } from 'lucide-react'
import {
  advanceListening,
  listeningExercises,
  listeningScore,
  newListeningProgress,
  type ListeningExercise,
  type ListeningProgress,
} from './listeningEngine'
import { useListeningAudio } from './useListeningAudio'
import { VoiceHelp } from './VoiceHelp'
import type { AppState } from './engine'
import './Dialogues.css'
import './Listening.css'

export function Listening({
  state,
  commit,
}: {
  state: AppState
  commit: (next: AppState) => boolean
}) {
  const [selected, setSelected] = useState<string | null>(null)
  const exercises = listeningExercises.filter(
    (exercise) => exercise.languageId === state.languageId,
  )
  const exercise = exercises.find((item) => item.id === selected)
  const save = (id: string, progress: ListeningProgress) =>
    commit({ ...state, listening: { ...state.listening, [id]: progress } })
  if (exercise)
    return (
      <ListeningPractice
        key={exercise.id}
        exercise={exercise}
        progress={state.listening[exercise.id] ?? newListeningProgress(exercise)}
        save={(progress) => save(exercise.id, progress)}
        back={() => setSelected(null)}
      />
    )
  return (
    <section className="dialogues">
      <div className="dialogue-intro">
        <span className="eyebrow">PRIMERO EL OÍDO, DESPUÉS EL TEXTO</span>
        <h2>Escucha con un propósito</h2>
        <p>
          Capta la idea general, vuelve a escuchar para encontrar detalles y revisa la conversación
          al terminar. Puedes repetir el audio tantas veces como necesites.
        </p>
        <p className="dialogue-muted">
          {exercises.filter((item) => state.listening[item.id]?.stage === 'completed').length} de{' '}
          {exercises.length} prácticas completadas · Tus respuestas y notas se guardan en este
          navegador.
        </p>
      </div>
      {!exercises.length && (
        <div className="dialogue-panel">
          <h2>Próximamente en este idioma</h2>
          <p>Las primeras prácticas de escucha están disponibles en alemán.</p>
        </div>
      )}
      <div className="dialogue-grid">
        {exercises.map((item, index) => {
          const progress = state.listening[item.id]
          return (
            <article className="dialogue-panel" key={item.id}>
              <Headphones aria-hidden="true" />
              <h2>Escucha {index + 1}</h2>
              <p>Conversación cotidiana · Nivel inicial · 3 preguntas</p>
              <p className="dialogue-status">
                {progress?.stage === 'completed'
                  ? `${listeningScore(item, progress)} / 3 respuestas correctas`
                  : progress
                    ? 'Práctica en curso'
                    : 'Por descubrir'}
              </p>
              <button
                className="secondary"
                onClick={() => {
                  if (progress || save(item.id, newListeningProgress(item))) setSelected(item.id)
                }}
              >
                {progress?.stage === 'completed'
                  ? 'Ver mi práctica'
                  : progress
                    ? 'Continuar escucha'
                    : 'Empezar escucha'}
              </button>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function ListeningPractice({
  exercise,
  progress,
  save,
  back,
}: {
  exercise: ListeningExercise
  progress: ListeningProgress
  save: (progress: ListeningProgress) => boolean
  back: () => void
}) {
  const audio = useListeningAudio(exercise.languageId)
  const [rate, setRate] = useState(1)
  const [transcript, setTranscript] = useState(false)
  const review = progress.stage === 'review' || progress.stage === 'completed'
  const text = exercise.lines.map((line) => line.text).join('\n\n')
  const advance = () => {
    if (save(advanceListening(progress))) audio.stop()
  }
  return (
    <section className="dialogues dialogue-workspace listening" aria-label="Práctica de escucha">
      <button className="text-button" onClick={back}>
        <ArrowLeft size={17} /> Todas las escuchas
      </button>
      <div className="dialogue-intro">
        <span className="eyebrow">
          {progress.stage === 'gist'
            ? '1. IDEA GENERAL'
            : progress.stage === 'details'
              ? '2. ENCUENTRA LOS DETALLES'
              : '3. REVISA LO QUE ENTENDISTE'}
        </span>
        <h2>
          {review
            ? 'Tu escucha, paso a paso'
            : progress.stage === 'gist'
              ? '¿Qué está pasando?'
              : 'Ahora escucha con más atención'}
        </h2>
        <p>
          {review
            ? 'Compara tus respuestas y vuelve a escuchar los fragmentos que te costaron.'
            : progress.stage === 'gist'
              ? 'Escucha la conversación completa. No hace falta entender cada palabra: busca el sentido general.'
              : 'Lee estas dos preguntas y vuelve a escuchar buscando las pistas. Tu primera respuesta ya está guardada.'}
        </p>
      </div>
      <div className="dialogue-panel listening-player">
        <div className="listening-controls">
          <button
            className="primary"
            disabled={audio.status === 'loading'}
            onClick={() => audio.play(text, rate)}
          >
            <Volume2 size={18} />{' '}
            {audio.status === 'playing' ? 'Volver a escuchar todo' : 'Escuchar conversación'}
          </button>
          {audio.status !== 'idle' && (
            <button className="secondary" onClick={audio.stop}>
              <Square size={16} /> Detener audio
            </button>
          )}
          <label>
            Velocidad
            <select
              value={rate}
              onChange={(event) => {
                audio.stop()
                setRate(Number(event.target.value))
              }}
            >
              <option value={1}>Normal</option>
              <option value={0.75}>Lenta</option>
            </select>
          </label>
        </div>
        <p className="dialogue-muted">
          Voz sintética del dispositivo · Usa auriculares si te ayuda.
        </p>
        <span role="status">
          {audio.status === 'loading'
            ? 'Buscando una voz…'
            : audio.status === 'playing'
              ? 'Reproduciendo…'
              : ''}
        </span>
        {audio.error && <p role="alert">{audio.error}</p>}
      </div>
      {!review && (
        <>
          {exercise.questions.map((question, index) => {
            if (progress.stage === 'gist' ? index !== 0 : index === 0) return null
            return (
              <fieldset className="dialogue-panel listening-question" key={index}>
                <legend>{question.prompt}</legend>
                {question.options.map((option, choice) => (
                  <label className="listening-option" key={option}>
                    <input
                      type="radio"
                      name={`question-${index}`}
                      checked={progress.answers[index] === choice}
                      onChange={() =>
                        save({
                          ...progress,
                          answers: progress.answers.map((answer, i) =>
                            i === index ? choice : answer,
                          ),
                        })
                      }
                    />
                    {option}
                  </label>
                ))}
              </fieldset>
            )
          })}
          <p className="dialogue-muted">
            La transcripción y las respuestas se muestran después de completar las preguntas.
          </p>
          <button
            className="primary"
            disabled={
              progress.stage === 'gist'
                ? progress.answers[0] === null
                : progress.answers.some((answer) => answer === null)
            }
            onClick={advance}
          >
            {progress.stage === 'gist'
              ? 'Guardar idea general y continuar'
              : 'Comprobar respuestas'}
          </button>
        </>
      )}
      {review && (
        <>
          <div className="dialogue-panel listening-result">
            <h3>
              {progress.stage === 'completed'
                ? 'Práctica completada'
                : 'Resultado de esta práctica'}
              : {listeningScore(exercise, progress)} / {exercise.questions.length}
            </h3>
            <p>
              Este resultado corresponde a estas preguntas; no mide tu nivel general del idioma.
              Escucha de nuevo y observa qué palabras te dieron la pista.
            </p>
          </div>
          {exercise.questions.map((question, index) => (
            <article className="dialogue-panel listening-result" key={index}>
              <h3>{question.prompt}</h3>
              <p>
                <strong>
                  {question.correct === progress.answers[index] ? 'Correcto' : 'Por revisar'}
                </strong>{' '}
                · Tu respuesta: {question.options[progress.answers[index]!]}
              </p>
              {question.correct !== progress.answers[index] && (
                <p>
                  Respuesta correcta: <strong>{question.options[question.correct]}</strong>
                </p>
              )}
              <p>{question.explanation}</p>
              <button
                className="text-button"
                onClick={() => audio.play(exercise.lines[question.evidence].text, rate)}
              >
                <Volume2 size={17} /> Escuchar pista {index + 1}
              </button>
            </article>
          ))}
          <button
            className="secondary"
            aria-expanded={transcript}
            onClick={() => setTranscript(!transcript)}
          >
            {transcript ? 'Ocultar transcripción' : 'Ver transcripción completa'}
          </button>
          {transcript && (
            <div className="dialogue-lines">
              {exercise.lines.map((line, index) => (
                <article className="dialogue-panel" key={index}>
                  <div className="dialogue-line-heading">
                    <strong>{line.speaker}</strong>
                    <button
                      className="text-button"
                      aria-label={`Escuchar fragmento ${index + 1}`}
                      onClick={() => audio.play(line.text, rate)}
                    >
                      <Volume2 size={18} /> Escuchar
                    </button>
                  </div>
                  <p className="dialogue-original" lang={exercise.languageId}>
                    {line.text}
                  </p>
                  <details>
                    <summary>Ver traducción</summary>
                    <p>{line.translation}</p>
                  </details>
                </article>
              ))}
            </div>
          )}
          <label className="dialogue-notes">
            Lo que descubrí al escuchar
            <textarea
              rows={3}
              maxLength={4000}
              value={progress.notes}
              placeholder="Una palabra que reconocí, una frase que confundí…"
              onChange={(event) => save({ ...progress, notes: event.target.value })}
            />
          </label>
          <div className="dialogue-actions">
            {progress.stage === 'review' ? (
              <button className="primary" onClick={advance}>
                Completar escucha
              </button>
            ) : (
              <button className="secondary" onClick={back}>
                Volver a las escuchas
              </button>
            )}
          </div>
        </>
      )}
      {audio.missingVoice && (
        <VoiceHelp
          phrase={{
            id: exercise.id,
            languageId: exercise.languageId,
            text,
            translation: '',
            context: '',
            tags: [],
            source: 'starter',
            archived: false,
            createdAt: '2026-09-18T00:00:00.000Z',
          }}
          loading={audio.status === 'loading'}
          onClose={audio.closeHelp}
          onRetry={() => audio.play(text, rate)}
        />
      )}
    </section>
  )
}
