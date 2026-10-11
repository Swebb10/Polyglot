import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  answer,
  introduceCurrent,
  introducedToday,
  archivePhrase,
  beginSession,
  getQueue,
  initialState,
  parseState,
  Rating,
  repository,
  restoreCard,
  STORAGE_KEY,
  streak,
} from '../src/engine'
const rate = (
  state: Parameters<typeof answer>[0],
  rating: Parameters<typeof answer>[1],
  date: Date,
) => answer(introduceCurrent(state, date), rating, date)
const now = new Date('2026-09-17T15:00:00Z')
afterEach(() => vi.unstubAllGlobals())
describe('learning and persistence', () => {
  it('requires the introduction before a first answer and persists it across reloads', () => {
    const state = beginSession(initialState(), now)
    expect(answer(state, Rating.Good, now).logs).toHaveLength(0)
    const learned = introduceCurrent(state, now)
    expect(introducedToday(learned, 'de', now)).toBe(1)
    expect(parseState(JSON.stringify(learned)).introduced).toEqual(learned.introduced)
    expect(answer(learned, Rating.Good, now).logs).toHaveLength(1)
  })
  it('limits new phrases across sessions, preserves reviews and resets on the next local day', () => {
    let state = initialState()
    state.settings.de = { dailyNewLimit: 1 }
    state = rate(beginSession(state, now), Rating.Again, now)
    expect(getQueue(state, 'de', now)).toEqual([])
    expect(getQueue(state, 'de', new Date(now.getTime() + 120000))).toEqual(['de-starter-1'])
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)
    expect(getQueue(state, 'de', tomorrow)).toEqual(['de-starter-1', 'de-starter-2'])
    state.settings.de.dailyNewLimit = 0
    expect(getQueue(state, 'de', tomorrow)).toEqual(['de-starter-1'])
  })
  it('loads old backups with defaults and counts their first reviews toward today’s limit', () => {
    const state = rate(beginSession(initialState(), now), Rating.Good, now)
    const legacy = JSON.parse(JSON.stringify(state))
    delete legacy.settings
    delete legacy.introduced
    legacy.phrases.forEach((p: Record<string, unknown>) => delete p.archived)
    const migrated = parseState(JSON.stringify(legacy))
    expect(migrated.logs).toEqual(state.logs)
    expect(migrated.cards).toEqual(state.cards)
    expect(getQueue(migrated, 'de', now)).toHaveLength(4)
    expect(introducedToday(migrated, 'de', now)).toBe(1)
  })
  it('removes a phrase from an active queue without losing history or freeing its daily allowance', () => {
    let state = rate(beginSession(initialState(), now), Rating.Good, now)
    state = archivePhrase(state, 'de-starter-1')
    expect(state.logs).toHaveLength(1)
    expect(introducedToday(state, 'de', now)).toBe(1)
    expect(state.session?.index).toBe(0)
    expect(state.session?.queue[0]).toBe('de-starter-2')
    state = archivePhrase(state, 'de-starter-2')
    expect(state.session?.queue[0]).toBe('de-starter-3')
    expect(parseState(JSON.stringify(state))).toEqual(state)
    expect(getQueue(state, 'de', new Date(now.getTime() + 86400000))).not.toContain('de-starter-1')
  })
  it('creates a bounded session and restores the exact next phrase after serialization', () => {
    const start = beginSession(initialState(), now)
    expect(start.session?.queue).toHaveLength(5)
    const next = rate(start, Rating.Good, now)
    const restored = parseState(JSON.stringify(next))
    expect(restored.session?.index).toBe(1)
    expect(restored.logs).toHaveLength(1)
    expect(restoreCard(restored.cards['de-starter-1']).due.getTime()).toBeGreaterThan(now.getTime())
    expect(beginSession(restored, now)).toEqual(restored)
  })
  it('prioritizes due reviews and excludes cards scheduled in the future', () => {
    const next = rate(beginSession(initialState(), now), Rating.Again, now)
    expect(getQueue(next, 'de', now)).not.toContain('de-starter-1')
    expect(getQueue(next, 'de', new Date(now.getTime() + 120000))[0]).toBe('de-starter-1')
    const russianQueue = getQueue(next, 'ru', now)
    expect(russianQueue).toHaveLength(5)
    expect(
      russianQueue.every((id) => next.phrases.find((p) => p.id === id)?.languageId === 'ru'),
    ).toBe(true)
  })
  it('schedules easy recall farther away than a lapse', () => {
    const s = beginSession(initialState(), now)
    const again = rate(s, Rating.Again, now)
    const easy = rate(s, Rating.Easy, now)
    expect(Date.parse(easy.cards['de-starter-1'].due)).toBeGreaterThan(
      Date.parse(again.cards['de-starter-1'].due),
    )
  })
  it('does not record answers after the session ends', () => {
    let state = beginSession(initialState(), now)
    for (let i = 0; i < 5; i++) state = rate(state, Rating.Good, now)
    expect(rate(state, Rating.Good, now).logs).toHaveLength(5)
  })
  it('validates imports, references and session language boundaries', () => {
    const state = beginSession(initialState(), now)
    expect(() => parseState('{')).toThrow()
    expect(() => parseState(JSON.stringify({ ...state, version: 2 }))).toThrow()
    expect(() =>
      parseState(JSON.stringify({ ...state, session: { ...state.session, index: 900 } })),
    ).toThrow()
    expect(() => parseState(JSON.stringify({ ...state, languageId: 'ru' }))).toThrow()
    expect(() =>
      parseState(JSON.stringify({ ...state, phrases: [...state.phrases, state.phrases[0]] })),
    ).toThrow()
  })
  it('persists atomic state and rejects stale writes', () => {
    const memory = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => memory.set(k, v),
    })
    const saved = repository.save(rate(beginSession(initialState(), now), Rating.Good, now), 0)
    expect(repository.load()).toEqual(saved)
    expect(memory.has(STORAGE_KEY)).toBe(true)
    expect(() => repository.save(initialState(), 0)).toThrow(/pestaña/)
  })
  it('surfaces storage failures instead of claiming success', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    expect(() => repository.save(initialState(), 0)).toThrow('QuotaExceededError')
  })
  it('counts consecutive local dates without mixing languages', () => {
    const state = rate(beginSession(initialState(), now), Rating.Good, now)
    expect(streak(state, 'de', now)).toBe(1)
    expect(streak(state, 'ru', now)).toBe(0)
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)
    expect(streak(state, 'de', tomorrow)).toBe(1)
    tomorrow.setDate(tomorrow.getDate() + 1)
    expect(streak(state, 'de', tomorrow)).toBe(0)
  })
})
