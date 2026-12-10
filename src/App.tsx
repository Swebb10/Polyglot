import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  MessagesSquare,
  Headphones,
  Mic,
  UserRound,
  ChartNoAxesCombined,
  Check,
  ChevronRight,
  Download,
  Flame,
  Globe2,
  House,
  Leaf,
  Plus,
  Pencil,
  Trash2,
  SlidersHorizontal,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  Volume2,
  X,
} from 'lucide-react'
import { languages } from './data'
import { waitForVoice } from './speech'
import { VoiceHelp } from './VoiceHelp'
import { LearningSettings, DeletePhraseDialog } from './LearningSettings'
import { Dialogues } from './Dialogues'
import { Listening } from './Listening'
import { Pronunciation } from './Pronunciation'
import { Personal } from './Personal'
import { SkillProgress } from './SkillProgress'
import { Tutor } from './Tutor'
import {
  answer,
  archivePhrase,
  dailyLimit,
  introducedToday,
  introduceCurrent,
  beginSession,
  dayKey,
  getQueue,
  initialState,
  intervalLabel,
  parseState,
  preview,
  Rating,
  repository,
  STORAGE_KEY,
  streak,
  type AppState,
  type Grade,
  type Phrase,
} from './engine'
import './App.css'
import { useTheme } from './theme'

type View =
  | 'today'
  | 'library'
  | 'progress'
  | 'study'
  | 'dialogues'
  | 'listening'
  | 'pronunciation'
  | 'personal'
  | 'tutor'
const titles = {
  today: 'Tu espacio para aprender',
  library: 'Tu biblioteca de frases y palabras',
  progress: 'Cada día cuenta',
  study: 'Un paso más, una frase más',
  dialogues: 'Aprende con diálogos',
  listening: 'Entrena tu oído',
  pronunciation: 'Dale voz a lo que aprendes',
  personal: 'Habla de tu vida',
  tutor: 'Conversa con tu Tutor IA',
}
function readInitial() {
  try {
    return { state: repository.load(), error: '' }
  } catch {
    return {
      state: initialState(),
      error:
        'No se pudieron leer tus datos. No los sobrescribiremos. Exporta una copia y revisa el almacenamiento del navegador.',
    }
  }
}
const loadResult = readInitial()
export default function App() {
  const { theme, choose: chooseTheme, themeError } = useTheme()
  const [state, setState] = useState<AppState>(loadResult.state)
  const current = useRef(state)
  const [error, setError] = useState(loadResult.error)
  const [recoveryRequired, setRecoveryRequired] = useState(!!loadResult.error)
  const [view, setView] = useState<View>('today')
  const [personalPhrase, setPersonalPhrase] = useState<Phrase | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Phrase | null>(null)
  const [deleting, setDeleting] = useState<Phrase | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [draft, setDraft] = useState('')
  const [toast, setToast] = useState('')
  const [voiceHelp, setVoiceHelp] = useState<Phrase | null>(null)
  const [loadingVoice, setLoadingVoice] = useState(false)
  const speechRequest = useRef<AbortController | null>(null)
  const speaking = useRef<SpeechSynthesisUtterance | null>(null)
  const [importState, setImportState] = useState<AppState | null>(null)
  const [clock, setClock] = useState(() => Date.now())
  const importInput = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 30000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return
      try {
        const next = repository.load()
        current.current = next
        setState(next)
        setRevealed(false)
        setDraft('')
        setToast('Progreso actualizado desde otra pestaña.')
      } catch {
        setError('No se pudieron leer los cambios de otra pestaña. Recarga para continuar.')
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(''), 5000)
      return () => clearTimeout(timer)
    }
  }, [toast])
  function commit(next: AppState) {
    if (recoveryRequired) return false
    try {
      const saved = repository.save(next, current.current.revision)
      if (
        saved.session?.id !== current.current.session?.id ||
        saved.session?.index !== current.current.session?.index
      ) {
        setRevealed(false)
        setDraft('')
      }
      current.current = saved
      setState(saved)
      setError('')
      return true
    } catch (e) {
      setError(
        e instanceof Error && e.message.includes('pestaña')
          ? e.message
          : 'No se pudo guardar. El cambio no se ha registrado. Libera espacio o exporta una copia y vuelve a intentarlo.',
      )
      return false
    }
  }
  const now = new Date(clock)
  const language = languages.find((l) => l.id === state.languageId)!
  const phrases = state.phrases.filter((p) => p.languageId === state.languageId && !p.archived)
  const logs = state.logs.filter((l) => l.languageId === state.languageId)
  const studied = phrases.filter((p) => state.cards[p.id])
  const due = studied.filter((p) => Date.parse(state.cards[p.id].due) <= clock)
  const todayLogs = logs.filter((l) => dayKey(new Date(l.at)) === dayKey(now))
  const active = state.session && state.session.index < state.session.queue.length
  const session = state.session
  const currentPhrase = session
    ? state.phrases.find((p) => p.id === session.queue[session.index])
    : undefined
  const queue = getQueue(state, state.languageId, now)
  const isIntroduction =
    !!currentPhrase && !state.cards[currentPhrase.id] && !state.introduced[currentPhrase.id]
  const newToday = introducedToday(state, state.languageId, now)
  const newLimit = dailyLimit(state, state.languageId)
  const nextDue = studied
    .map((p) => state.cards[p.id].due)
    .filter((d) => Date.parse(d) > clock)
    .sort()[0]
  function start() {
    if (commit(beginSession(current.current))) setView('study')
  }
  function exportBackup() {
    try {
      const raw = recoveryRequired
        ? (localStorage.getItem(STORAGE_KEY) ?? '{}')
        : JSON.stringify(current.current, null, 2)
      const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = `polyglot-${dayKey(new Date())}.json`
      a.click()
      URL.revokeObjectURL(url)
      setToast('Copia de seguridad descargada.')
    } catch {
      setToast('No se pudo acceder al almacenamiento para exportar.')
    }
  }
  async function speak(phrase: Phrase) {
    if (!('speechSynthesis' in window)) {
      setToast('Este navegador no ofrece lectura en voz alta.')
      return
    }
    const locale = languages.find((l) => l.id === phrase.languageId)!.locale
    speechRequest.current?.abort()
    const request = new AbortController()
    speechRequest.current = request
    setLoadingVoice(true)
    const voice = await waitForVoice(speechSynthesis, locale, request.signal)
    if (request.signal.aborted) return
    setLoadingVoice(false)
    if (!voice) {
      setVoiceHelp(phrase)
      return
    }
    setVoiceHelp(null)
    speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(phrase.text)
    utterance.lang = locale
    utterance.voice = voice
    utterance.rate = 0.85
    speaking.current = utterance
    utterance.onend = () => {
      if (speaking.current === utterance) speaking.current = null
    }
    utterance.onerror = (event) => {
      if (speaking.current === utterance) speaking.current = null
      if (event.error === 'canceled' || event.error === 'interrupted') return
      if (event.error === 'voice-unavailable' || event.error === 'language-unavailable')
        setVoiceHelp(phrase)
      else
        setToast(
          'No se pudo reproducir la voz. Revisa el sonido del navegador e inténtalo de nuevo.',
        )
    }
    speechSynthesis.resume()
    speechSynthesis.speak(utterance)
  }
  function restoreBackup() {
    if (!importState) return
    let success = false
    if (recoveryRequired) {
      try {
        const saved = repository.recover(importState)
        current.current = saved
        setState(saved)
        setRecoveryRequired(false)
        setError('')
        setRevealed(false)
        setDraft('')
        success = true
      } catch {
        setToast('No se pudo restaurar la copia. Revisa los permisos o el espacio del navegador.')
      }
    } else success = commit({ ...importState, revision: current.current.revision })
    if (success) {
      setImportState(null)
      setView('today')
      setToast('Copia restaurada correctamente.')
    }
  }
  useEffect(() => {
    if ('speechSynthesis' in window) speechSynthesis.getVoices()
    return () => {
      speechRequest.current?.abort()
      if ('speechSynthesis' in window) speechSynthesis.cancel()
    }
  }, [])
  const status = (p: Phrase) =>
    !state.cards[p.id]
      ? 'Nueva'
      : Date.parse(state.cards[p.id].due) <= clock
        ? 'Para repasar'
        : 'Programada'
  const filtered = phrases.filter(
    (p) =>
      `${p.text} ${p.translation} ${p.tags.join(' ')}`
        .toLocaleLowerCase()
        .includes(query.toLocaleLowerCase()) &&
      (filter === 'all' ||
        (filter === 'vocabulary'
          ? p.tags.includes('Palabra')
          : filter === 'phrases'
            ? !p.tags.includes('Palabra')
            : filter === 'personal'
              ? p.source === 'personal'
              : filter === 'new'
                ? !state.cards[p.id]
                : state.cards[p.id] && Date.parse(state.cards[p.id].due) <= clock)),
  )
  const nav = [
    { id: 'today', title: 'Hoy', Icon: House },
    { id: 'library', title: 'Biblioteca', Icon: BookOpen },
    { id: 'dialogues', title: 'Diálogos', Icon: MessagesSquare },
    { id: 'listening', title: 'Escucha', Icon: Headphones },
    { id: 'pronunciation', title: 'Pronunciación', Icon: Mic },
    { id: 'personal', title: 'Mi vida', Icon: UserRound },
    { id: 'tutor', title: 'Tutor IA', Icon: Sparkles },
    { id: 'progress', title: 'Mi progreso', Icon: ChartNoAxesCombined },
  ] as const
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault()
            setView('today')
          }}
        >
          <span className="brand-icon">
            <Globe2 />
          </span>
          polyglot<span className="brand-dot">.</span>
        </a>
        <div className="workspace-label">TU ESPACIO PERSONAL</div>
        <nav aria-label="Navegación principal">
          {nav.map(({ id, title, Icon }) => (
            <button
              key={id}
              className={`nav-item ${view === id || (view === 'study' && id === 'today') ? 'selected' : ''}`}
              onClick={() => setView(id)}
              aria-label={title}
            >
              <Icon />
              <span>{title}</span>
              {id === 'today' && due.length > 0 && <span className="nav-count">{due.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-languages">
          <div className="workspace-label">
            MIS IDIOMAS <span>05</span>
          </div>
          {languages.map((l) => (
            <button
              key={l.id}
              aria-label={`Seleccionar ${l.name}`}
              disabled={!!active && l.id !== state.languageId}
              title={
                active && l.id !== state.languageId
                  ? 'Termina o cierra la sesión antes de cambiar de idioma'
                  : l.native
              }
              className={`language-item ${l.id === state.languageId ? 'active' : ''}`}
              onClick={() => {
                if (l.id === state.languageId) return
                if (commit({ ...current.current, languageId: l.id, session: null })) {
                  setView('today')
                  setFilter('all')
                  setQuery('')
                }
              }}
            >
              <span className={`flag ${l.id === 'ca' ? 'flag-catalan' : ''}`}>{l.flag}</span>
              <span>
                {l.name}
                <small>Frases y vocabulario</small>
              </span>
              {l.id === state.languageId && <span className="language-dot" />}
            </button>
          ))}
        </div>
        <div className="sidebar-bottom">
          <div className="local-note">
            <ShieldCheck />
            <div>
              Tu aprendizaje, contigo<small>Guardado en este navegador</small>
            </div>
          </div>
          <button className="backup-link" onClick={exportBackup}>
            <Download /> Exportar mi progreso
          </button>
          <button className="backup-link" onClick={() => importInput.current?.click()}>
            <Upload /> Restaurar una copia
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <span>
            Mi aprendizaje <ChevronRight size={15} />
            <strong>{language.name}</strong>
          </span>
          <div className="top-right">
            <label className="theme-control">
              <span>Tema</span>
              <select
                className="theme-select"
                aria-label="Tema de color"
                value={theme}
                onChange={(event) =>
                  chooseTheme(
                    event.target.value as
                      'light' | 'sunset' | 'blue' | 'black' | 'cyberpunk' | 'fjord' | 'porcelain',
                  )
                }
              >
                <option value="light">Claro original</option>
                <option value="sunset">Noche cítrica</option>
                <option value="blue">Blanco y azul</option>
                <option value="black">Negro</option>
                <option value="cyberpunk">Cyberpunk</option>
                <option value="fjord">Carbón y rojo</option>
                <option value="porcelain">Porcelana azul y rojo</option>
              </select>
            </label>
            <span className="streak">
              <Flame size={17} /> {streak(state, state.languageId, now)} días
            </span>
            <span className="avatar" aria-label="Perfil personal">
              S
            </span>
          </div>
        </header>
        <main>
          {themeError && <p role="status">{themeError}</p>}
          {error && (
            <div className="error" role="alert">
              {error} <button onClick={() => location.reload()}>Recargar</button>
            </div>
          )}
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {view === 'today'
                  ? new Intl.DateTimeFormat('es', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                    }).format(now)
                  : language.native}
              </div>
              <h1>{titles[view]}</h1>
              <p>
                {view === 'today'
                  ? 'Un poco cada día. Un mundo de posibilidades.'
                  : view === 'library'
                    ? 'Palabras y expresiones para situaciones de tu vida.'
                    : view === 'progress'
                      ? 'Tu constancia, en perspectiva.'
                      : view === 'dialogues'
                        ? 'Comprende, traduce y reconstruye con tus propias palabras.'
                        : view === 'listening'
                          ? 'Escucha, encuentra las pistas y comprueba lo que entendiste.'
                          : view === 'pronunciation'
                            ? 'Escucha el modelo, grábate y compara tus intentos.'
                            : view === 'personal'
                              ? 'Usa las estructuras para expresar tus propias ideas.'
                              : view === 'tutor'
                                ? 'Texto y voz por turnos, con IA en tu dispositivo.'
                                : 'Intenta recordar antes de descubrir la respuesta.'}
              </p>
            </div>
            {view !== 'study' &&
              view !== 'dialogues' &&
              view !== 'listening' &&
              view !== 'pronunciation' &&
              view !== 'personal' &&
              view !== 'tutor' && (
                <button className="secondary" onClick={() => setModal(true)}>
                  <Plus /> Añadir frase
                </button>
              )}
          </div>
          {view === 'dialogues' && (
            <Dialogues
              key={state.languageId}
              state={state}
              commit={commit}
              speak={speak}
              clock={clock}
            />
          )}
          {view === 'listening' && (
            <Listening key={state.languageId} state={state} commit={commit} />
          )}
          {view === 'tutor' && <Tutor key={state.languageId} languageId={state.languageId} />}
          {view === 'pronunciation' && (
            <Pronunciation key={state.languageId} state={state} personalPhrase={personalPhrase} />
          )}
          {view === 'personal' && (
            <Personal
              key={state.languageId}
              state={state}
              commit={commit}
              onRecord={(phrase) => {
                setPersonalPhrase(phrase)
                setView('pronunciation')
              }}
            />
          )}
          {view !== 'study' &&
            view !== 'dialogues' &&
            view !== 'listening' &&
            view !== 'pronunciation' &&
            view !== 'personal' &&
            view !== 'tutor' && (
              <div className="learning-budget">
                <span>
                  <strong>
                    {newToday} / {newLimit}
                  </strong>{' '}
                  frases nuevas hoy · {language.name}
                </span>
                <button className="text-button" onClick={() => setSettingsOpen(true)}>
                  <SlidersHorizontal /> Ajustar mi ritmo
                </button>
              </div>
            )}
          {view === 'today' && (
            <>
              <div className="dashboard-grid">
                <section className="session-hero">
                  <div className="hero-top">
                    <span className="hero-pill">
                      <span>{language.flag}</span> {language.native}
                    </span>
                    <span className="hero-kicker">TU SESIÓN DE HOY</span>
                  </div>
                  <h2>
                    {active
                      ? 'Tu sesión te espera.'
                      : todayLogs.length
                        ? 'Sigue haciendo camino.'
                        : 'Hagamos espacio\npara otro idioma.'}
                  </h2>
                  <p>
                    {active
                      ? `${state.session!.index} de ${state.session!.queue.length} frases completadas. Continúa donde lo dejaste.`
                      : phrases.length
                        ? 'Recuerda, descubre y vuelve a intentarlo.\nCada frase es una pequeña conexión.'
                        : 'Empieza tu colección con una frase que quieras aprender.'}
                  </p>
                  <div className="hero-bottom">
                    <button
                      className="hero-button"
                      onClick={phrases.length ? start : () => setModal(true)}
                      disabled={!!phrases.length && !active && !queue.length}
                    >
                      {active
                        ? 'Continuar sesión'
                        : !phrases.length
                          ? 'Añadir mi primera frase'
                          : queue.length
                            ? 'Empezar sesión'
                            : 'Todo al día'}
                      <ArrowRight />
                    </button>
                    <span>
                      {active
                        ? 'Progreso guardado'
                        : queue.length
                          ? `${Math.min(due.length, 15)} repasos · ${queue.length - Math.min(due.length, 15)} nuevas`
                          : nextDue
                            ? `Próximo repaso: ${new Date(nextDue).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`
                            : 'A tu ritmo'}
                    </span>
                  </div>
                  <div className="hero-watermark" aria-hidden="true">
                    Aa
                  </div>
                </section>
                <section className="daily-card">
                  <div className="section-label">
                    <span>Tu objetivo de hoy</span>
                    <Sparkles size={18} />
                  </div>
                  <div
                    className="goal-ring"
                    style={{
                      background: `conic-gradient(var(--progress-fill) ${Math.min(todayLogs.length / 10, 1) * 360}deg, var(--progress-track) 0deg)`,
                    }}
                  >
                    <div>
                      <strong>
                        {todayLogs.length}
                        <span>/10</span>
                      </strong>
                      <small>respuestas</small>
                    </div>
                  </div>
                  <h3>{todayLogs.length >= 10 ? '¡Objetivo alcanzado!' : 'Construye el hábito'}</h3>
                  <p>
                    {todayLogs.length >= 10
                      ? 'Ya dedicaste un momento a tu idioma.'
                      : 'Diez pequeños pasos también te llevan lejos.'}
                  </p>
                </section>
              </div>
              <div className="stats-row">
                <Stat
                  label="Para repasar"
                  value={due.length}
                  detail="Frases que vuelven a ti"
                  icon={<BookOpen />}
                />
                <Stat
                  label="Frases estudiadas"
                  value={studied.length}
                  detail={`de ${phrases.length} en tu biblioteca`}
                  icon={<Check />}
                />
                <Stat
                  label="Días consecutivos"
                  value={streak(state, state.languageId, now)}
                  detail="Tu ritmo, tu camino"
                  icon={<Flame />}
                />
              </div>
              <section className="library-preview">
                <div className="section-heading">
                  <div>
                    <h2>Pequeñas frases, grandes comienzos</h2>
                    <p>Conecta con situaciones de tu día a día.</p>
                  </div>
                  <button className="text-button" onClick={() => setView('library')}>
                    Ver biblioteca <ArrowUpRight />
                  </button>
                </div>
                <div className="phrase-grid">
                  {phrases.slice(0, 3).map((p, i) => (
                    <article className="preview-card" key={p.id}>
                      <div className="preview-top">
                        <span className={`topic topic-${i}`}>{p.tags[0] || 'Mi colección'}</span>
                        <button
                          className="icon-button"
                          onClick={() => speak(p)}
                          aria-label={`Escuchar ${p.text}`}
                        >
                          <Volume2 />
                        </button>
                      </div>
                      <h3 lang={language.locale}>{p.text}</h3>
                      <p>{p.translation}</p>
                      <div className="preview-footer">
                        <span>{status(p)}</span>
                        <span>{p.source === 'starter' ? 'Frase inicial' : 'Personal'}</span>
                      </div>
                    </article>
                  ))}
                </div>
                {!phrases.length && (
                  <div className="empty">
                    <Globe2 />
                    <h3>Un nuevo idioma, una página en blanco.</h3>
                    <p>Añade tus propias frases para empezar o revisa tu biblioteca.</p>
                  </div>
                )}
              </section>
              <div className="learning-note">
                <span className="leaf-icon">
                  <Leaf />
                </span>
                <p>
                  <strong>Dale contexto a cada palabra.</strong>
                  <br />
                  El contexto te ayuda a conectar lo que aprendes con lo que quieres decir.
                </p>
                <span>UN HÁBITO A LA VEZ</span>
              </div>
            </>
          )}
          {view === 'library' && (
            <section>
              <div className="library-controls">
                <label className="search">
                  <Search />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar una frase, traducción o tema"
                    aria-label="Buscar frases"
                  />
                </label>
                <select
                  aria-label="Filtrar frases"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">Todo el contenido</option>
                  <option value="vocabulary">Vocabulario</option>
                  <option value="phrases">Frases completas</option>
                  <option value="due">Para repasar</option>
                  <option value="new">Nuevas</option>
                  <option value="personal">Mis frases</option>
                </select>
              </div>
              <div className="result-count">
                {filtered.length} entradas · {language.name}
              </div>
              <div className="library-list">
                {filtered.map((p) => (
                  <article key={p.id} className="library-card">
                    <div>
                      <span className="topic">{p.tags.join(' · ') || 'Mi colección'}</span>
                      <h3 lang={language.locale}>{p.text}</h3>
                      <p>{p.translation}</p>
                      <details>
                        <summary>Ver contexto</summary>
                        <p>{p.context || 'Todavía no has añadido contexto a esta frase.'}</p>
                      </details>
                    </div>
                    <div className="library-card-side">
                      <div className="phrase-actions">
                        <button
                          className="icon-button"
                          aria-label={`Editar ${p.text}`}
                          onClick={() => setEditing(p)}
                        >
                          <Pencil />
                        </button>
                        <button
                          className="icon-button"
                          aria-label={`Eliminar ${p.text}`}
                          onClick={() => setDeleting(p)}
                        >
                          <Trash2 />
                        </button>
                      </div>
                      <button
                        className="icon-button"
                        aria-label={`Escuchar ${p.text}`}
                        onClick={() => speak(p)}
                      >
                        <Volume2 />
                      </button>
                      <span className={`status ${status(p) === 'Para repasar' ? 'due' : ''}`}>
                        {status(p)}
                      </span>
                      {state.cards[p.id] && (
                        <small>
                          {new Date(state.cards[p.id].due).toLocaleString('es', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </small>
                      )}
                    </div>
                  </article>
                ))}
              </div>
              {!filtered.length && (
                <div className="empty">
                  <Search />
                  <h3>No hay frases aquí todavía.</h3>
                  <p>Prueba otra búsqueda o añade una frase a tu colección.</p>
                </div>
              )}
            </section>
          )}
          {view === 'progress' && (
            <>
              <SkillProgress
                key={state.languageId}
                state={state}
                clock={clock}
                navigate={setView}
              />
              <div className="stats-row">
                <Stat
                  label="Frases estudiadas"
                  value={studied.length}
                  detail="Al menos una respuesta"
                  icon={<BookOpen />}
                />
                <Stat
                  label="Respuestas registradas"
                  value={logs.length}
                  detail="En este idioma"
                  icon={<Check />}
                />
                <Stat
                  label="Racha actual"
                  value={streak(state, state.languageId, now)}
                  detail="Días consecutivos con tarjetas"
                  icon={<Flame />}
                />
              </div>
              <section className="activity-panel">
                <h2>Tu última semana</h2>
                <p>
                  Respuestas de tarjetas por día. Los demás ejercicios se muestran arriba por
                  habilidad.
                </p>
                <div className="week-chart">
                  {Array.from({ length: 7 }, (_, i) => {
                    const date = new Date(now)
                    date.setDate(date.getDate() - 6 + i)
                    const n = logs.filter((l) => dayKey(new Date(l.at)) === dayKey(date)).length
                    const max = Math.max(
                      10,
                      ...Array.from({ length: 7 }, (_, j) => {
                        const d = new Date(now)
                        d.setDate(d.getDate() - j)
                        return logs.filter((l) => dayKey(new Date(l.at)) === dayKey(d)).length
                      }),
                    )
                    return (
                      <div className="chart-column" key={dayKey(date)}>
                        <span>{n}</span>
                        <div className="bar-track">
                          <div
                            style={{ height: `${Math.max((n / max) * 100, 2)}%` }}
                            className={i === 6 ? 'today' : ''}
                          />
                        </div>
                        <small>{date.toLocaleDateString('es', { weekday: 'short' })}</small>
                      </div>
                    )
                  })}
                </div>
              </section>
              <section className="activity-panel">
                <h2>Últimos repasos</h2>
                {logs.length ? (
                  <div className="review-history">
                    {logs
                      .slice(-8)
                      .reverse()
                      .map((l) => (
                        <div key={l.id}>
                          <span>
                            {state.phrases.find((p) => p.id === l.phraseId)?.text}
                            <small>{new Date(l.at).toLocaleString('es')}</small>
                          </span>
                          <span className="status">
                            {['', 'Otra vez', 'Difícil', 'Bien', 'Fácil'][l.rating]}
                          </span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="empty">
                    <Leaf />
                    <p>Tu progreso empieza con la primera sesión.</p>
                    <button className="primary" onClick={start} disabled={!queue.length}>
                      Empezar sesión <ArrowRight />
                    </button>
                  </div>
                )}
                <p className="metric-note">
                  Estas métricas reflejan tu práctica; no equivalen a una certificación de nivel.
                </p>
              </section>
            </>
          )}
          {view === 'study' && (
            <section className="study-area">
              {currentPhrase && session ? (
                <>
                  <div className="study-toolbar">
                    <span>
                      Frase {session.index + 1} de {session.queue.length}
                    </span>
                    <button
                      className="text-button"
                      onClick={() => {
                        setView('today')
                        setToast('Sesión pausada. Puedes retomarla cuando quieras.')
                      }}
                    >
                      Pausar <X />
                    </button>
                  </div>
                  <progress
                    value={session.index}
                    max={session.queue.length}
                    aria-label="Progreso de la sesión"
                  />
                  <article className="study-card">
                    {isIntroduction ? (
                      <div className="introduction">
                        <span className="eyebrow">APRENDER · UNA FRASE NUEVA</span>
                        <h2 lang={language.locale}>{currentPhrase.text}</h2>
                        <p className="intro-translation">{currentPhrase.translation}</p>
                        <button className="secondary" onClick={() => speak(currentPhrase)}>
                          <Volume2 /> Escuchar frase
                        </button>
                        <div className="intro-context">
                          <span className="topic">
                            {currentPhrase.tags.join(' · ') || 'Mi colección'}
                          </span>
                          <h3>Entiende el contexto</h3>
                          <p>
                            {currentPhrase.context ||
                              'Imagina una situación de tu vida en la que usarías esta frase.'}
                          </p>
                        </div>
                        <p>
                          Lee, escucha si tienes una voz disponible y repite la frase. Cuando estés
                          listo, intenta decirla sin verla.
                        </p>
                        {newToday >= newLimit ? (
                          <p role="status">
                            Ya alcanzaste el límite de hoy. Cierra esta sesión y vuelve mañana o
                            ajusta tu ritmo.
                          </p>
                        ) : (
                          <button
                            className="primary"
                            onClick={() => {
                              const next = introduceCurrent(current.current)
                              if (next === current.current) {
                                setToast('Ya alcanzaste tu límite diario de frases nuevas.')
                                return
                              }
                              commit(next)
                            }}
                          >
                            Intentar recordarla <ArrowRight />
                          </button>
                        )}
                      </div>
                    ) : (
                      <>
                        <span className="eyebrow">
                          ¿CÓMO LO DIRÍAS EN {language.name.toLocaleUpperCase()}?
                        </span>
                        <h2>{currentPhrase.translation}</h2>
                        <span className="topic">{currentPhrase.tags[0] || 'Mi colección'}</span>
                        <label className="recall-label" htmlFor="recall">
                          Intenta recordarlo o escríbelo (opcional)
                        </label>
                        <textarea
                          id="recall"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          placeholder="Escribe lo que recuerdes…"
                          maxLength={500}
                          readOnly={revealed}
                        />
                        {!revealed ? (
                          <button className="primary reveal" onClick={() => setRevealed(true)}>
                            Mostrar respuesta <ArrowRight />
                          </button>
                        ) : (
                          <div className="answer-panel">
                            <div>
                              <h3 lang={language.locale}>{currentPhrase.text}</h3>
                              <button
                                className="icon-button"
                                aria-label="Escuchar respuesta"
                                onClick={() => speak(currentPhrase)}
                              >
                                <Volume2 />
                              </button>
                            </div>
                            <p>{currentPhrase.context}</p>
                            <hr />
                            <p className="rating-question">
                              Compara tu respuesta. ¿Qué tan fácil fue recordarla?
                            </p>
                            <div className="rating-buttons">
                              {(
                                [
                                  { grade: Rating.Again, label: 'Otra vez' },
                                  { grade: Rating.Hard, label: 'Difícil' },
                                  { grade: Rating.Good, label: 'Bien' },
                                  { grade: Rating.Easy, label: 'Fácil' },
                                ] as { grade: Grade; label: string }[]
                              ).map(({ grade, label }) => (
                                <button
                                  key={grade}
                                  className={`rating rating-${grade}`}
                                  onClick={() => {
                                    commit(answer(current.current, grade))
                                    setClock(Date.now())
                                  }}
                                >
                                  {label}
                                  <small>
                                    {intervalLabel(
                                      preview(state, currentPhrase.id)[grade].card.due,
                                    )}
                                  </small>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </article>
                  <p className="study-footnote">
                    <ShieldCheck size={16} /> Cada respuesta se guarda al calificarla.
                  </p>
                  <button
                    className="text-button end-session"
                    onClick={() => {
                      if (commit({ ...current.current, session: null })) setView('today')
                    }}
                  >
                    Cerrar sesión de estudio
                  </button>
                </>
              ) : (
                <div className="session-complete">
                  <div className="complete-icon">
                    <Check />
                  </div>
                  <span className="eyebrow">{session ? 'SESIÓN COMPLETADA' : 'TODO AL DÍA'}</span>
                  <h2>{session ? 'Hoy avanzaste un poco más.' : 'Dale tiempo a lo aprendido.'}</h2>
                  <p>
                    {session
                      ? `${session.queue.length} respuestas guardadas. Tus próximas revisiones ya están programadas.`
                      : 'Vuelve cuando haya repasos pendientes o añade nuevas frases.'}
                  </p>
                  <button className="primary" onClick={() => setView('today')}>
                    Volver a mi espacio <ArrowRight />
                  </button>
                  <button className="text-button" onClick={() => setView('progress')}>
                    Ver mi progreso
                  </button>
                </div>
              )}
            </section>
          )}
          <footer>
            polyglot. <span>Aprender es conectar.</span>
            <span className="footer-save">
              <ShieldCheck size={14} /> {error ? 'Revisa el guardado' : 'Progreso local'}
            </span>
          </footer>
        </main>
      </div>
      {loadingVoice && !voiceHelp && (
        <div className="toast" role="status">
          Comprobando voces disponibles…
        </div>
      )}
      {voiceHelp && (
        <VoiceHelp
          phrase={voiceHelp}
          loading={loadingVoice}
          onClose={() => {
            speechRequest.current?.abort()
            setLoadingVoice(false)
            setVoiceHelp(null)
          }}
          onRetry={() => {
            void speak(voiceHelp)
          }}
        />
      )}
      {toast && !loadingVoice && (
        <div className="toast" role="status">
          <Check size={18} />
          {toast}
        </div>
      )}
      {settingsOpen && (
        <LearningSettings
          language={language.name}
          limit={newLimit}
          onClose={() => setSettingsOpen(false)}
          onSave={(limit) => {
            if (
              commit({
                ...current.current,
                settings: {
                  ...current.current.settings,
                  [state.languageId]: { dailyNewLimit: limit },
                },
                session: null,
              })
            ) {
              setSettingsOpen(false)
              setToast('Ritmo guardado para este idioma.')
              return true
            }
            return false
          }}
        />
      )}
      {deleting && (
        <DeletePhraseDialog
          phrase={deleting}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            if (commit(archivePhrase(current.current, deleting.id))) {
              setDeleting(null)
              setRevealed(false)
              setDraft('')
              setToast('Frase eliminada de tu biblioteca. Historial conservado.')
            }
          }}
        />
      )}
      {(modal || editing) && (
        <PhraseDialog
          language={language.name}
          phrase={editing ?? undefined}
          onClose={() => {
            setModal(false)
            setEditing(null)
          }}
          onSave={(data) => {
            const duplicate = current.current.phrases.some(
              (p) =>
                !p.archived &&
                p.id !== editing?.id &&
                p.languageId === state.languageId &&
                p.text.toLocaleLowerCase().trim() === data.text.toLocaleLowerCase().trim(),
            )
            if (duplicate) return 'Esta frase ya está en tu biblioteca.'
            if (editing) {
              if (
                !commit({
                  ...current.current,
                  phrases: current.current.phrases.map((p) =>
                    p.id === editing.id ? { ...p, ...data } : p,
                  ),
                })
              )
                return 'No se pudo guardar la frase.'
              setEditing(null)
              setRevealed(false)
              setDraft('')
              setToast('Frase actualizada. Tus repasos se conservan.')
              return ''
            }
            if (
              commit({
                ...current.current,
                phrases: [
                  ...current.current.phrases,
                  {
                    ...data,
                    id: crypto.randomUUID(),
                    languageId: state.languageId,
                    createdAt: new Date().toISOString(),
                    source: 'personal',
                    archived: false,
                  },
                ],
              })
            ) {
              setModal(false)
              setToast('Frase añadida. Aparecerá en una próxima sesión.')
              return ''
            }
            return 'No se pudo guardar la frase. Revisa el aviso de almacenamiento.'
          }}
        />
      )}
      <input
        ref={importInput}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          try {
            if (file.size > 20_000_000) throw new Error()
            setImportState(parseState(await file.text()))
          } catch {
            setToast('La copia no es válida o supera los 20 MB. Tus datos siguen intactos.')
          }
        }}
      />
      {importState && (
        <ConfirmImport
          data={importState}
          onCancel={() => setImportState(null)}
          onConfirm={restoreBackup}
        />
      )}
    </div>
  )
}
function Stat({
  label,
  value,
  detail,
  icon,
}: {
  label: string
  value: number
  detail: string
  icon: ReactNode
}) {
  return (
    <div className="stat-card">
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
      <span className="stat-icon">{icon}</span>
    </div>
  )
}
function PhraseDialog({
  language,
  phrase,
  onClose,
  onSave,
}: {
  language: string
  phrase?: Phrase
  onClose: () => void
  onSave: (data: Pick<Phrase, 'text' | 'translation' | 'context' | 'tags'>) => string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const text = String(data.get('text')).trim()
    const translation = String(data.get('translation')).trim()
    if (!text || !translation) {
      setError('Escribe una frase y su traducción.')
      return
    }
    setError(
      onSave({
        text,
        translation,
        context: String(data.get('context')).trim(),
        tags: String(data.get('tags'))
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 8)
          .map((t) => t.slice(0, 40)),
      }),
    )
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="phrase-dialog-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="dialog-header">
        <div>
          <span className="eyebrow">TU COLECCIÓN · {language}</span>
          <h2 id="phrase-dialog-title">{phrase ? 'Editar frase' : 'Una frase para recordar'}</h2>
        </div>
        <button type="button" className="icon-button" aria-label="Cerrar" onClick={onClose}>
          <X />
        </button>
      </div>
      <p>
        {phrase
          ? 'Puedes corregir el texto, la traducción y el contexto. Los repasos y el historial se conservan.'
          : 'Guarda algo que hayas leído, escuchado o quieras decir.'}
      </p>
      <form onSubmit={submit}>
        <label>
          Frase en {language}
          <textarea
            autoFocus
            name="text"
            defaultValue={phrase?.text}
            required
            maxLength={500}
            placeholder="La frase que quieres aprender"
          />
        </label>
        <label>
          Traducción al español
          <input
            name="translation"
            defaultValue={phrase?.translation}
            required
            maxLength={500}
            placeholder="¿Qué significa?"
          />
        </label>
        <label>
          Contexto <span>(opcional)</span>
          <textarea
            name="context"
            defaultValue={phrase?.context}
            maxLength={1000}
            placeholder="Dónde la encontraste o cuándo la usarías"
          />
        </label>
        <label>
          Temas <span>(separados por comas, hasta 8)</span>
          <input
            name="tags"
            defaultValue={phrase?.tags.join(', ')}
            maxLength={320}
            placeholder="Viajes, trabajo, conversación"
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button className="secondary" type="button" onClick={onClose}>
            Cancelar
          </button>
          <button className="primary" type="submit">
            <Plus /> {phrase ? 'Guardar cambios' : 'Guardar frase'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
function ConfirmImport({
  data,
  onCancel,
  onConfirm,
}: {
  data: AppState
  onCancel: () => void
  onConfirm: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="restore-title" onCancel={onCancel}>
      <h2 id="restore-title">Restaurar esta copia</h2>
      <p>
        Contiene {data.phrases.length} frases y {data.logs.length} respuestas. Reemplazará los datos
        actuales de este navegador. Exporta tu progreso primero si quieres conservarlo.
      </p>
      <div className="dialog-actions">
        <button className="secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button className="primary" onClick={onConfirm}>
          Restaurar copia
        </button>
      </div>
    </dialog>
  )
}
