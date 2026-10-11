import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Volume2 } from 'lucide-react'
import {
  advanceDialogue,
  dialogues,
  newDialogueProgress,
  type DialogueProgress,
} from './dialogueEngine'
import type { AppState, Phrase } from './engine'
import './Dialogues.css'
import { languages } from './data'

const labels = {
  read: 'Comprender',
  translate: 'Tu traducción',
  waiting: 'Pausa de 24 horas',
  reconstruct: 'Reconstruir',
  compare: 'Comparar',
  completed: 'Completado',
}
const formatDate = (value: string) =>
  new Intl.DateTimeFormat('es', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))

export function Dialogues({
  state,
  commit,
  speak,
  clock,
}: {
  state: AppState
  commit: (state: AppState) => boolean
  speak: (phrase: Phrase) => void
  clock: number
}) {
  const [selected, setSelected] = useState<string | null>(null)
  const languageName = languages
    .find((language) => language.id === state.languageId)!
    .name.toLowerCase()
  const available = dialogues.filter((dialogue) => dialogue.languageId === state.languageId)
  const dialogue = available.find((item) => item.id === selected)
  const completed = available.filter(
    (item) => state.dialogues[item.id]?.stage === 'completed',
  ).length
  const save = (id: string, progress: DialogueProgress) =>
    commit({
      ...state,
      dialogues: { ...state.dialogues, [id]: progress },
    })

  if (!dialogue)
    return (
      <section className="dialogues">
        <div className="dialogue-intro">
          <span className="eyebrow">DEL CONTEXTO A TUS PROPIAS PALABRAS</span>
          <h2>Una conversación, dos direcciones</h2>
          <p>
            Comprende un diálogo, tradúcelo al español y vuelve al día siguiente para reconstruirlo
            en el idioma que estudias.
          </p>
          <p className="dialogue-muted">
            {completed} de {available.length} diálogos completados · Progreso y borradores guardados
            en este navegador e incluidos en tu copia de seguridad.
          </p>
        </div>
        {!available.length && (
          <div className="dialogue-panel">
            <h2>Próximamente en este idioma</h2>
            <p>Puedes seguir estudiando tus frases de este idioma en la biblioteca.</p>
          </div>
        )}
        <div className="dialogue-grid">
          {available.map((item) => {
            const progress = state.dialogues[item.id]
            const ready = progress?.stage === 'waiting' && Date.parse(progress.readyAt!) <= clock
            return (
              <article className="dialogue-panel" key={item.id}>
                <span className="eyebrow">INICIAL · {item.lines.length} INTERVENCIONES</span>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                <p className="dialogue-status">
                  {ready
                    ? 'Listo para reconstruir'
                    : progress
                      ? labels[progress.stage]
                      : 'Por descubrir'}
                </p>
                {progress?.stage === 'waiting' && !ready && (
                  <p className="dialogue-muted">Disponible el {formatDate(progress.readyAt!)}.</p>
                )}
                <button
                  className="secondary"
                  onClick={() => {
                    if (progress || save(item.id, newDialogueProgress(item))) setSelected(item.id)
                  }}
                >
                  {progress?.stage === 'completed'
                    ? 'Ver mi trabajo'
                    : progress
                      ? 'Continuar diálogo'
                      : 'Empezar diálogo'}
                  <ArrowRight size={17} />
                </button>
              </article>
            )
          })}
        </div>
      </section>
    )

  const progress = state.dialogues[dialogue.id] ?? newDialogueProgress(dialogue)
  const { stage } = progress
  const isComparison = stage === 'compare' || stage === 'completed'
  const showOriginal = stage === 'read' || stage === 'translate' || isComparison
  const ready = !!progress.readyAt && Date.parse(progress.readyAt) <= clock
  const completeDraft = (
    stage === 'translate' ? progress.translations : progress.reconstruction
  ).every((text) => text.trim())
  function updateLine(field: 'translations' | 'reconstruction', index: number, text: string) {
    save(dialogue!.id, {
      ...progress,
      [field]: progress[field].map((value, i) => (i === index ? text : value)),
    })
  }
  const advance = () => save(dialogue.id, advanceDialogue(progress))
  return (
    <section className="dialogues dialogue-workspace" aria-label="Ejercicio de diálogo">
      <button className="text-button" onClick={() => setSelected(null)}>
        <ArrowLeft size={17} /> Todos los diálogos
      </button>
      <div className="dialogue-intro">
        <span className="eyebrow">{labels[stage]}</span>
        <h2>{dialogue.title}</h2>
        <p>{dialogue.description}</p>
        <ol className="dialogue-steps" aria-label="Etapas del diálogo">
          {(['read', 'translate', 'waiting', 'reconstruct', 'compare'] as const).map((step, i) => (
            <li
              key={step}
              aria-current={
                stage === step || (stage === 'completed' && step === 'compare') ? 'step' : undefined
              }
            >
              {i + 1}. {labels[step]}
            </li>
          ))}
        </ol>
      </div>
      {stage === 'read' && (
        <p>
          Lee y escucha las intervenciones. Abre la traducción de referencia cuando la necesites.
          Antes de continuar, asegúrate de comprender la conversación.
        </p>
      )}
      {stage === 'translate' && (
        <p>
          Escribe en español el significado de cada intervención con tus propias palabras. Puedes
          volver a escuchar el {languageName}. Tus borradores se guardan al escribir.
        </p>
      )}
      {stage === 'waiting' ? (
        <div className="dialogue-panel dialogue-pause">
          <span className="eyebrow">TU TRADUCCIÓN ESTÁ GUARDADA</span>
          <h3>{ready ? 'Ya puedes reconstruir el diálogo' : 'Dale tiempo a tu memoria'}</h3>
          <p>
            La reconstrucción estará disponible el <strong>{formatDate(progress.readyAt!)}</strong>,
            24 horas después de guardar tu traducción. Puedes cerrar la aplicación y volver
            entonces.
          </p>
          <p>
            En la siguiente etapa verás tu español e intentarás expresarlo en {languageName} sin
            consultar el original.
          </p>
          <button className="primary" disabled={!ready} onClick={advance}>
            Reconstruir en {languageName} <ArrowRight size={17} />
          </button>
        </div>
      ) : (
        <>
          {stage === 'reconstruct' && (
            <p>
              Usa tu traducción para reconstruir el {languageName}. Si no recuerdas algo, escribe lo
              que puedas y usa «…» para los huecos. El original aparecerá cuando termines tu
              intento.
            </p>
          )}
          {isComparison && (
            <div className="dialogue-panel dialogue-feedback">
              <h3>{stage === 'completed' ? 'Ciclo completado' : 'Observa, compara y aprende'}</h3>
              <p>
                El original es una referencia, no la única respuesta válida. Una diferencia no
                siempre es un error. Revisa el significado, el orden de las palabras y lo que te
                costó recordar.
              </p>
              {progress.completedAt && (
                <p className="dialogue-muted">Completado el {formatDate(progress.completedAt)}.</p>
              )}
            </div>
          )}
          <div className="dialogue-lines">
            {dialogue.lines.map((line, index) => (
              <article className="dialogue-panel dialogue-line" key={index}>
                <div className="dialogue-line-heading">
                  <strong>
                    {index + 1}. {line.speaker}
                  </strong>
                  {showOriginal && (
                    <button
                      className="text-button"
                      aria-label={`Escuchar intervención ${index + 1}`}
                      onClick={() =>
                        speak({
                          id: `${dialogue.id}-${index}`,
                          languageId: dialogue.languageId,
                          text: line.text,
                          translation: line.translation,
                          context: dialogue.tip,
                          tags: [],
                          source: 'starter',
                          createdAt: '2026-09-18T00:00:00.000Z',
                          archived: false,
                        })
                      }
                    >
                      <Volume2 size={18} /> Escuchar
                    </button>
                  )}
                </div>
                {showOriginal && (
                  <div>
                    <span className="dialogue-caption">Original en {languageName}</span>
                    <p lang={dialogue.languageId} className="dialogue-original">
                      {line.text}
                    </p>
                  </div>
                )}
                {stage === 'read' && (
                  <details>
                    <summary>Ver traducción de referencia</summary>
                    <p>{line.translation}</p>
                  </details>
                )}
                {stage === 'translate' && (
                  <label>
                    Tu traducción al español · {index + 1}
                    <textarea
                      maxLength={2000}
                      rows={3}
                      value={progress.translations[index]}
                      onChange={(event) => updateLine('translations', index, event.target.value)}
                    />
                  </label>
                )}
                {(stage === 'reconstruct' || isComparison) && (
                  <div>
                    <span className="dialogue-caption">Tu traducción al español</span>
                    <p className="dialogue-answer">{progress.translations[index]}</p>
                  </div>
                )}
                {stage === 'reconstruct' && (
                  <label>
                    Tu reconstrucción en {languageName} · {index + 1}
                    <textarea
                      lang={dialogue.languageId}
                      spellCheck={false}
                      autoComplete="off"
                      maxLength={2000}
                      rows={3}
                      value={progress.reconstruction[index]}
                      onChange={(event) => updateLine('reconstruction', index, event.target.value)}
                    />
                  </label>
                )}
                {isComparison && (
                  <div>
                    <span className="dialogue-caption">Tu reconstrucción en {languageName}</span>
                    <p lang={dialogue.languageId} className="dialogue-answer">
                      {progress.reconstruction[index]}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
          {showOriginal && (
            <aside className="dialogue-tip">
              <strong>Una pista del idioma</strong>
              <p>{dialogue.tip}</p>
            </aside>
          )}
          {isComparison && (
            <label className="dialogue-notes">
              Mis dudas y descubrimientos
              <textarea
                rows={4}
                maxLength={4000}
                placeholder="¿Qué palabra faltó? ¿Qué expresión quieres volver a practicar?"
                value={progress.notes}
                onChange={(event) => save(dialogue.id, { ...progress, notes: event.target.value })}
              />
            </label>
          )}
          <div className="dialogue-actions">
            {stage === 'read' && (
              <button className="primary" onClick={advance}>
                Comprendido: traducir al español <ArrowRight size={17} />
              </button>
            )}
            {stage === 'translate' && (
              <button className="primary" disabled={!completeDraft} onClick={advance}>
                Guardar traducción y esperar 24 horas <Check size={17} />
              </button>
            )}
            {stage === 'reconstruct' && (
              <button className="primary" disabled={!completeDraft} onClick={advance}>
                Comparar con el original <ArrowRight size={17} />
              </button>
            )}
            {stage === 'compare' && (
              <button className="primary" onClick={advance}>
                Completar diálogo <Check size={17} />
              </button>
            )}
            {stage === 'completed' && (
              <button className="secondary" onClick={() => setSelected(null)}>
                Volver a los diálogos
              </button>
            )}
            {(stage === 'translate' || stage === 'reconstruct') && !completeDraft && (
              <p className="dialogue-muted">
                Escribe un intento en cada intervención para continuar.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  )
}
