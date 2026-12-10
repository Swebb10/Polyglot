import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs'
import { z } from 'zod'
import { languages, starterPhrases } from './data'
import { catalogPhrases } from './contentCatalog'
import { dialogueRecordsSchema } from './dialogueEngine'
import { listeningRecordsSchema } from './listeningEngine'
import { personalRecordsSchema } from './personalEngine'

const iso = z.string().datetime()
const number = z.number().finite().nonnegative()
const languageId = z
  .string()
  .refine((id) => languages.some((l) => l.id === id), 'Idioma no compatible')
const phraseSchema = z.object({
  id: z
    .string()
    .min(1)
    .max(100)
    .refine((id) => !Object.prototype.hasOwnProperty.call(Object.prototype, id)),
  languageId,
  text: z.string().trim().min(1).max(500),
  translation: z.string().trim().min(1).max(500),
  context: z.string().max(1000),
  tags: z.array(z.string().max(40)).max(8),
  source: z.enum(['starter', 'personal']),
  createdAt: iso,
  archived: z.boolean().default(false),
})
const cardSchema = z.object({
  due: iso,
  stability: number,
  difficulty: number.max(10),
  elapsed_days: number,
  scheduled_days: number,
  reps: number.int(),
  lapses: number.int(),
  state: z.number().int().min(0).max(3),
  learning_steps: number.int(),
  last_review: iso.optional(),
})
const logSchema = z.object({
  id: z.string(),
  phraseId: z.string(),
  languageId,
  at: iso,
  rating: z.number().int().min(1).max(4),
  due: iso,
})
const sessionSchema = z.object({
  id: z.string(),
  languageId,
  queue: z.array(z.string()).max(20),
  index: number.int(),
  startedAt: iso,
})
export const stateSchema = z
  .object({
    version: z.literal(1),
    revision: number.int(),
    contentPacks: z.array(z.string().max(80)).max(100).default([]),
    languageId,
    phrases: z.array(phraseSchema).max(10000),
    cards: z.record(z.string(), cardSchema),
    logs: z.array(logSchema).max(100000),
    session: sessionSchema.nullable(),
    settings: z
      .record(z.string(), z.object({ dailyNewLimit: z.number().int().min(0).max(20) }))
      .default({}),
    introduced: z.record(z.string(), iso).default({}),
    dialogues: dialogueRecordsSchema,
    listening: listeningRecordsSchema,
    personal: personalRecordsSchema,
  })
  .superRefine((state, ctx) => {
    const ids = new Set(state.phrases.map((p) => p.id))
    if (
      Object.keys(state.introduced).some((id) => !ids.has(id)) ||
      Object.keys(state.settings).some((id) => !languages.some((l) => l.id === id))
    )
      ctx.addIssue({ code: 'custom', message: 'Preferencias o aprendizaje inválidos' })
    if (ids.size !== state.phrases.length)
      ctx.addIssue({ code: 'custom', message: 'Frases duplicadas' })
    if (
      Object.keys(state.cards).some((id) => !ids.has(id)) ||
      state.logs.some(
        (log) =>
          !state.phrases.some((p) => p.id === log.phraseId && p.languageId === log.languageId),
      )
    )
      ctx.addIssue({ code: 'custom', message: 'Referencias inválidas' })
    if (
      state.session &&
      (state.session.languageId !== state.languageId ||
        state.session.index > state.session.queue.length ||
        new Set(state.session.queue).size !== state.session.queue.length ||
        state.session.queue.some(
          (id) =>
            !state.phrases.some((p) => p.id === id && p.languageId === state.session!.languageId),
        ))
    )
      ctx.addIssue({ code: 'custom', message: 'Sesión inválida' })
  })
export type Phrase = z.infer<typeof phraseSchema>
export type StoredCard = z.infer<typeof cardSchema>
export type AppState = z.infer<typeof stateSchema>
export const STORAGE_KEY = 'polyglot.state.v1'
export const scheduler = fsrs({ enable_fuzz: false, request_retention: 0.9 })
export { Rating }
export type { Grade }
export const initialState = (): AppState => ({
  version: 1,
  revision: 0,
  contentPacks: ['essentials-v1', 'essentials-v2'],
  languageId: 'de',
  phrases: [...starterPhrases, ...catalogPhrases].map((p) => ({
    ...p,
    tags: [...p.tags],
    archived: false,
  })),
  cards: {},
  logs: [],
  session: null,
  settings: {},
  introduced: {},
  dialogues: {},
  listening: {},
  personal: {},
})
export function restoreCard(card: StoredCard): Card {
  return {
    ...card,
    due: new Date(card.due),
    last_review: card.last_review ? new Date(card.last_review) : undefined,
  }
}
function storeCard(card: Card): StoredCard {
  return { ...card, due: card.due.toISOString(), last_review: card.last_review?.toISOString() }
}
export function parseState(raw: string): AppState {
  const state = stateSchema.parse(JSON.parse(raw))
  if (state.contentPacks.includes('essentials-v2')) return state
  const existing = new Set(state.phrases.map((phrase) => phrase.id))
  const additions = catalogPhrases.filter((phrase) => !existing.has(phrase.id))
  // Never replace edits, resurrect archived entries, or alter a running study session.
  if (state.phrases.length + additions.length > 10000) return state
  return {
    ...state,
    contentPacks: [...state.contentPacks, 'essentials-v2'],
    phrases: [...state.phrases, ...additions.map((p) => ({ ...p, tags: [...p.tags] }))],
  }
}
// Only this adapter knows about browser storage. A cloud adapter can replace it later.
export const repository = {
  load(): AppState {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? parseState(raw) : initialState()
  },
  recover(state: AppState): AppState {
    const next = stateSchema.parse({ ...state, revision: 1 })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    return next
  },
  save(state: AppState, expectedRevision: number): AppState {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw && parseState(raw).revision !== expectedRevision)
      throw new Error('Hay cambios en otra pestaña. Recarga antes de continuar.')
    const next = stateSchema.parse({ ...state, revision: expectedRevision + 1 })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    return next
  },
}
export function getQueue(state: AppState, id: string, now = new Date()): string[] {
  const phrases = state.phrases.filter((p) => p.languageId === id && !p.archived)
  const due = phrases
    .filter((p) => state.cards[p.id] && new Date(state.cards[p.id].due) <= now)
    .sort((a, b) => Date.parse(state.cards[a.id].due) - Date.parse(state.cards[b.id].due))
    .slice(0, 15)
  const pending = phrases.filter((p) => !state.cards[p.id] && state.introduced[p.id])
  const available = Math.max(0, dailyLimit(state, id) - introducedToday(state, id, now))
  const fresh = phrases
    .filter((p) => !state.cards[p.id] && !state.introduced[p.id])
    .slice(0, available)
  return [...due, ...pending, ...fresh].slice(0, 20).map((p) => p.id)
}
export function dailyLimit(state: AppState, id: string) {
  return state.settings[id]?.dailyNewLimit ?? 5
}
export function introducedToday(state: AppState, id: string, now = new Date()) {
  const first = new Map<string, string>()
  for (const log of state.logs)
    if (log.languageId === id && (!first.has(log.phraseId) || log.at < first.get(log.phraseId)!))
      first.set(log.phraseId, log.at)
  for (const p of state.phrases)
    if (p.languageId === id && state.introduced[p.id]) first.set(p.id, state.introduced[p.id])
  return [...first.values()].filter((at) => dayKey(new Date(at)) === dayKey(now)).length
}
export function introduceCurrent(state: AppState, now = new Date()): AppState {
  const session = state.session
  const id = session?.queue[session.index]
  if (!id || state.cards[id] || state.introduced[id]) return state
  if (introducedToday(state, session!.languageId, now) >= dailyLimit(state, session!.languageId))
    return state
  return { ...state, introduced: { ...state.introduced, [id]: now.toISOString() } }
}
export function archivePhrase(state: AppState, id: string): AppState {
  const session = state.session
  const before = session?.queue.slice(0, session.index).filter((item) => item !== id) ?? []
  const after = session?.queue.slice(session.index).filter((item) => item !== id) ?? []
  return {
    ...state,
    phrases: state.phrases.map((p) => (p.id === id ? { ...p, archived: true } : p)),
    session: session ? { ...session, queue: [...before, ...after], index: before.length } : null,
  }
}
export function beginSession(state: AppState, now = new Date()): AppState {
  if (state.session && state.session.index < state.session.queue.length) {
    const session = state.session
    let remaining = Math.max(
      0,
      dailyLimit(state, state.languageId) - introducedToday(state, state.languageId, now),
    )
    const pending = session.queue.slice(session.index).filter((id) => {
      if (state.phrases.find((p) => p.id === id)?.archived) return false
      if (state.cards[id] || state.introduced[id]) return true
      return remaining-- > 0
    })
    return {
      ...state,
      session: { ...session, queue: [...session.queue.slice(0, session.index), ...pending] },
    }
  }
  const queue = getQueue(state, state.languageId, now)
  return {
    ...state,
    session: queue.length
      ? {
          id: crypto.randomUUID(),
          languageId: state.languageId,
          queue,
          index: 0,
          startedAt: now.toISOString(),
        }
      : null,
  }
}
export function answer(state: AppState, rating: Grade, now = new Date()): AppState {
  const session = state.session
  if (!session || session.index >= session.queue.length) return state
  const id = session.queue[session.index]
  if (!state.cards[id] && !state.introduced[id]) return state
  const card = state.cards[id] ? restoreCard(state.cards[id]) : createEmptyCard(now)
  const next = scheduler.next(card, now, rating)
  return {
    ...state,
    cards: { ...state.cards, [id]: storeCard(next.card) },
    logs: [
      ...state.logs,
      {
        id: crypto.randomUUID(),
        phraseId: id,
        languageId: session.languageId,
        at: now.toISOString(),
        rating,
        due: next.card.due.toISOString(),
      },
    ],
    session: { ...session, index: session.index + 1 },
  }
}
export function preview(state: AppState, id: string, now = new Date()) {
  return scheduler.repeat(
    state.cards[id] ? restoreCard(state.cards[id]) : createEmptyCard(now),
    now,
  )
}
export function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export function streak(state: AppState, id: string, now = new Date()) {
  const dates = new Set(
    state.logs.filter((l) => l.languageId === id).map((l) => dayKey(new Date(l.at))),
  )
  const cursor = new Date(now)
  if (!dates.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  let count = 0
  while (dates.has(dayKey(cursor))) {
    count++
    cursor.setDate(cursor.getDate() - 1)
  }
  return count
}
export function intervalLabel(date: Date, now = new Date()) {
  const minutes = Math.max(1, Math.round((date.getTime() - now.getTime()) / 60000))
  if (minutes < 60) return `${minutes} min`
  if (minutes < 1440) return `${Math.round(minutes / 60)} h`
  return `${Math.round(minutes / 1440)} d`
}
