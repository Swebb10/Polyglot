import { expect, it } from 'vitest'
import { advancePersonal, newPersonalProgress, personalLessons } from '../src/personalEngine'
import { initialState, parseState } from '../src/engine'

it('requires guided answers and a self-reported oral attempt before completing', () => {
  let progress = newPersonalProgress(personalLessons[0])
  expect(advancePersonal(progress)).toEqual(progress)
  progress = advancePersonal({
    ...progress,
    answers: ['Ich lerne Deutsch.', 'Am Abend.', 'Und du?'],
  })
  expect(progress.stage).toBe('personal')
  expect(advancePersonal(progress)).toEqual(progress)
  progress = { ...progress, text: 'Ich lerne Deutsch. Und du?' }
  expect(advancePersonal(progress).stage).toBe('personal')
  progress = advancePersonal({ ...progress, spoken: true })
  expect(progress.stage).toBe('completed')
  expect(progress.completedAt).toBeTruthy()
})
it('migrates older backups, roundtrips drafts and rejects broken records', () => {
  const state = initialState()
  const legacy = JSON.parse(JSON.stringify(state))
  delete legacy.personal
  expect(parseState(JSON.stringify(legacy)).personal).toEqual({})
  state.personal[personalLessons[0].id] = newPersonalProgress(personalLessons[0])
  expect(parseState(JSON.stringify(state))).toEqual(state)
  for (const personal of [
    { unknown: newPersonalProgress(personalLessons[0]) },
    { [personalLessons[0].id]: { ...newPersonalProgress(personalLessons[0]), stage: 'completed' } },
    { [personalLessons[0].id]: { ...newPersonalProgress(personalLessons[0]), answers: [] } },
  ])
    expect(() => parseState(JSON.stringify({ ...state, personal }))).toThrow()
})
