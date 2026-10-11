import { expect, it } from 'vitest'
import { initialState } from '../src/engine'
import { skillProgress } from '../src/skillMetrics'
import { dialogues, newDialogueProgress } from '../src/dialogueEngine'
import { listeningExercises, newListeningProgress } from '../src/listeningEngine'
import { personalLessons, newPersonalProgress } from '../src/personalEngine'

it('separates completed evidence from drafts and uses only checked listening answers', () => {
  const state = initialState()
  const at = '2026-09-18T12:00:00.000Z'
  state.dialogues[dialogues[0].id] = {
    ...newDialogueProgress(dialogues[0]),
    stage: 'completed',
    completedAt: at,
  }
  state.dialogues[dialogues[1].id] = {
    ...newDialogueProgress(dialogues[1]),
    stage: 'waiting',
    readyAt: at,
  }
  state.listening[listeningExercises[0].id] = {
    ...newListeningProgress(listeningExercises[0]),
    stage: 'review',
    answers: [1, 0, 0],
  }
  state.listening[listeningExercises[1].id] = {
    ...newListeningProgress(listeningExercises[1]),
    answers: [0, null, null],
  }
  state.personal[personalLessons[0].id] = {
    ...newPersonalProgress(personalLessons[0]),
    text: 'Ich lerne Deutsch.',
  }
  const metrics = skillProgress(state, [], Date.parse(at))
  expect(metrics.dialogues).toMatchObject({ completed: 1, pending: 1, ready: 1 })
  expect(metrics.listening).toMatchObject({ completed: 0, correct: 2, questions: 3 })
  expect(metrics.personal).toMatchObject({ completed: 0, texts: 1, spoken: 0 })
  expect(metrics.pronunciation.recordings).toBe(0)
  state.languageId = 'ru'
  const other = skillProgress(state, [])
  expect(other.dialogues).toMatchObject({ total: 4, completed: 0, pending: 0 })
  expect(other.listening.questions).toBe(0)
  expect(other.personal.texts).toBe(0)
})
