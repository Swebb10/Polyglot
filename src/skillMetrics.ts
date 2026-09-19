import type { AppState } from './engine'
import { dialogues } from './dialogueEngine'
import { listeningExercises, listeningScore } from './listeningEngine'
import { personalLessons } from './personalEngine'
import type { VoiceRecording } from './recordings'

export function skillProgress(state: AppState, recordings: VoiceRecording[], now = Date.now()) {
  const language = state.languageId
  const phrases = state.phrases.filter(
    (phrase) => phrase.languageId === language && !phrase.archived,
  )
  const reviews = state.logs.filter((log) => log.languageId === language)
  const dialogueItems = dialogues.filter((item) => item.languageId === language)
  const completedDialogues = dialogueItems.filter(
    (item) => state.dialogues[item.id]?.stage === 'completed',
  )
  const readyDialogues = dialogueItems.filter((item) => {
    const progress = state.dialogues[item.id]
    return progress?.stage === 'waiting' && progress.readyAt && Date.parse(progress.readyAt) <= now
  })
  const listeningItems = listeningExercises.filter((item) => item.languageId === language)
  const evaluated = listeningItems.filter((item) =>
    ['review', 'completed'].includes(state.listening[item.id]?.stage),
  )
  const personalItems = personalLessons.filter((item) => item.languageId === language)
  const completedPersonal = personalItems.filter(
    (item) => state.personal[item.id]?.stage === 'completed',
  )
  const saved = recordings.filter((item) => item.languageId === language)
  return {
    memory: {
      studied: phrases.filter((phrase) => state.cards[phrase.id]).length,
      reviews: reviews.length,
      recalled: reviews.filter((log) => log.rating >= 3).length,
    },
    dialogues: {
      completed: completedDialogues.length,
      total: dialogueItems.length,
      pending: dialogueItems.filter(
        (item) => state.dialogues[item.id] && state.dialogues[item.id].stage !== 'completed',
      ).length,
      ready: readyDialogues.length,
      evidence: completedDialogues.map((item) => ({
        title: item.title,
        date: state.dialogues[item.id].completedAt!,
      })),
    },
    listening: {
      completed: listeningItems.filter((item) => state.listening[item.id]?.stage === 'completed')
        .length,
      total: listeningItems.length,
      correct: evaluated.reduce(
        (sum, item) => sum + listeningScore(item, state.listening[item.id]),
        0,
      ),
      questions: evaluated.reduce((sum, item) => sum + item.questions.length, 0),
      evidence: evaluated.map((item) => ({
        title: `Escucha ${listeningItems.indexOf(item) + 1}`,
        correct: listeningScore(item, state.listening[item.id]),
        total: item.questions.length,
      })),
    },
    personal: {
      completed: completedPersonal.length,
      total: personalItems.length,
      texts: personalItems.filter((item) => state.personal[item.id]?.text.trim()).length,
      spoken: personalItems.filter((item) => state.personal[item.id]?.spoken).length,
      evidence: completedPersonal.map((item) => ({
        title: item.title,
        date: state.personal[item.id].completedAt!,
      })),
    },
    pronunciation: {
      recordings: saved.length,
      phrases: new Set(saved.map((item) => `${item.phraseId}\0${item.text}`)).size,
      evidence: saved
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3)
        .map((item) => ({ title: item.text, date: item.createdAt })),
    },
  }
}
