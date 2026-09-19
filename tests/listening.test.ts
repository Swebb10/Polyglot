import { describe, expect, it } from 'vitest'
import {
  advanceListening,
  listeningExercises,
  listeningScore,
  newListeningProgress,
} from '../src/listeningEngine'
import { initialState, parseState } from '../src/engine'

describe('listening practice', () => {
  const exercise = listeningExercises[0]
  it('migrates old backups and preserves answers and notes', () => {
    const state = initialState()
    const legacy = JSON.parse(JSON.stringify(state))
    delete legacy.listening
    expect(parseState(JSON.stringify(legacy)).listening).toEqual({})
    state.listening[exercise.id] = {
      ...newListeningProgress(exercise),
      answers: [1, null, null],
      notes: 'Mi nota',
    }
    expect(parseState(JSON.stringify(state))).toEqual(state)
  })
  it('requires answers before revealing feedback and scores the actual choices', () => {
    let progress = newListeningProgress(exercise)
    expect(advanceListening(progress)).toEqual(progress)
    progress = advanceListening({ ...progress, answers: [1, null, null] })
    expect(progress.stage).toBe('details')
    expect(advanceListening(progress)).toEqual(progress)
    progress = advanceListening({ ...progress, answers: [1, 0, 0] })
    expect(progress.stage).toBe('review')
    expect(listeningScore(exercise, progress)).toBe(2)
    progress = advanceListening(progress, new Date('2026-09-18T12:00:00Z'))
    expect(progress.completedAt).toBe('2026-09-18T12:00:00.000Z')
    expect(progress.stage).toBe('completed')
  })
  it('rejects unknown exercises, invalid options and incomplete results', () => {
    const progress = newListeningProgress(exercise)
    for (const listening of [
      { unknown: progress },
      { [exercise.id]: { ...progress, answers: [9, null, null] } },
      { [exercise.id]: { ...progress, answers: [] } },
      { [exercise.id]: { ...progress, stage: 'review' } },
      { [exercise.id]: { ...progress, stage: 'completed', answers: [1, 2, 0] } },
    ])
      expect(() => parseState(JSON.stringify({ ...initialState(), listening }))).toThrow()
  })
  it('has usable evidence and answer keys for every exercise', () => {
    for (const item of listeningExercises)
      for (const question of item.questions) {
        expect(item.lines[question.evidence].text.length).toBeGreaterThan(0)
        expect(question.options[question.correct]).toBeTruthy()
        expect(new Set(question.options).size).toBe(question.options.length)
      }
  })
})
