import { describe, expect, it } from 'vitest'
import { advanceDialogue, dialogues, newDialogueProgress } from '../src/dialogueEngine'
import { initialState, parseState } from '../src/engine'

describe('bidirectional translation', () => {
  const now = new Date('2026-09-18T12:00:00Z')
  it('keeps drafts and notes in backups and migrates existing data', () => {
    const state = initialState()
    const legacy = JSON.parse(JSON.stringify(state))
    delete legacy.dialogues
    expect(parseState(JSON.stringify(legacy)).dialogues).toEqual({})
    state.dialogues[dialogues[0].id] = {
      ...newDialogueProgress(dialogues[0]),
      translations: ['Hola', '', '', ''],
      notes: 'Una duda',
    }
    expect(parseState(JSON.stringify(state))).toEqual(state)
  })
  it('requires a translation and enforces the full 24-hour delay', () => {
    let progress = advanceDialogue(newDialogueProgress(dialogues[0]), now)
    expect(progress.stage).toBe('translate')
    expect(advanceDialogue(progress, now)).toEqual(progress)
    progress = advanceDialogue({ ...progress, translations: ['Uno', 'Dos', 'Tres', 'Cuatro'] }, now)
    expect(progress.stage).toBe('waiting')
    const due = Date.parse(progress.readyAt!)
    expect(due - now.getTime()).toBe(24 * 60 * 60 * 1000)
    expect(advanceDialogue(progress, new Date(due - 1)).stage).toBe('waiting')
    progress = advanceDialogue(progress, new Date(due))
    expect(progress.stage).toBe('reconstruct')
    expect(advanceDialogue(progress).stage).toBe('reconstruct')
    progress = advanceDialogue({ ...progress, reconstruction: ['Hallo', '…', '…', '…'] })
    expect(progress.stage).toBe('compare')
    progress = advanceDialogue(progress, new Date(due + 1000))
    expect(progress.stage).toBe('completed')
    expect(progress.completedAt).toBe(new Date(due + 1000).toISOString())
  })
  it('rejects broken dialogue references, missing lines and invalid advanced stages', () => {
    const state = initialState()
    const progress = newDialogueProgress(dialogues[0])
    for (const records of [
      { unknown: progress },
      { [dialogues[0].id]: { ...progress, translations: [] } },
      { [dialogues[0].id]: { ...progress, stage: 'waiting' } },
      { [dialogues[0].id]: { ...progress, stage: 'completed' } },
    ])
      expect(() => parseState(JSON.stringify({ ...state, dialogues: records }))).toThrow()
  })
})
