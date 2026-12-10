import { expect, it } from 'vitest'
import { catalogLanguages, catalogPhrases, catalogRows } from '../src/contentCatalog'
import { addedDialogues, addedListening, addedPersonal } from '../src/contentExercises'
import { initialState, parseState, stateSchema, beginSession } from '../src/engine'
import { starterPhrases } from '../src/data'

it('has complete, distinct content and valid exercise references for each language', () => {
  expect(catalogRows).toHaveLength(75)
  for (const row of catalogRows) {
    expect(row.texts.length).toBeGreaterThanOrEqual(5)
    expect(row.texts.every((text) => !!text.trim())).toBe(true)
  }
  for (const languageId of catalogLanguages) {
    const phrases = catalogPhrases.filter((p) => p.languageId === languageId)
    expect(phrases.length).toBeGreaterThanOrEqual(
      languageId === 'ca' || languageId === 'zh-CN' ? 30 : 105,
    )
    expect(phrases.filter((p) => p.tags.includes('Palabra'))).toHaveLength(
      languageId === 'ca' || languageId === 'zh-CN' ? 10 : 35,
    )
    expect(new Set(phrases.map((p) => p.text)).size).toBe(75)
    expect(addedDialogues.filter((d) => d.languageId === languageId)).toHaveLength(
      languageId === 'ca' || languageId === 'zh-CN' ? 0 : 4,
    )
    expect(addedListening.filter((d) => d.languageId === languageId)).toHaveLength(
      languageId === 'ca' || languageId === 'zh-CN' ? 0 : 4,
    )
    expect(addedPersonal.filter((d) => d.languageId === languageId)).toHaveLength(
      languageId === 'ca' || languageId === 'zh-CN' ? 0 : 5,
    )
  }
  const all = [...catalogPhrases, ...addedDialogues, ...addedListening, ...addedPersonal]
  expect(new Set(all.map((item) => item.id)).size).toBe(all.length)
  for (const exercise of addedListening)
    for (const q of exercise.questions) {
      expect(q.correct).toBeGreaterThanOrEqual(0)
      expect(q.correct).toBeLessThan(q.options.length)
      expect(exercise.lines[q.evidence].text.trim()).not.toBe('')
      expect(q.explanation.length).toBeGreaterThan(15)
    }
  expect(stateSchema.safeParse(initialState()).success).toBe(true)
})

it('upgrades old saved data once without changing personal entries, archived cards or active sessions', () => {
  const old = beginSession(initialState())
  old.phrases = starterPhrases.map((p) => ({ ...p, archived: p.id === 'de-starter-20' }))
  old.phrases[0].text = 'Mi edición conservada'
  old.phrases.push({ ...old.phrases[1], id: 'mine', source: 'personal', text: 'Frase propia' })
  const raw = { ...old } as Partial<typeof old>
  delete raw.contentPacks
  const restored = parseState(JSON.stringify(raw))
  expect(restored.phrases.slice(0, old.phrases.length)).toEqual(old.phrases)
  expect(restored.session).toEqual(old.session)
  expect(restored.revision).toBe(old.revision)
  expect(restored.phrases.length).toBe(old.phrases.length + 585)
  const hidden = { ...restored, phrases: restored.phrases.map((p) => ({ ...p, archived: true })) }
  expect(parseState(JSON.stringify(hidden))).toEqual(hidden)
})
