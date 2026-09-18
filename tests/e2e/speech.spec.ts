import { test, expect } from '@playwright/test'
import { initialState } from '../../src/engine'

declare global {
  interface Window {
    speechTest: {
      voices: { name: string; lang: string }[]
      spoken: { text: string; lang: string; voice: string }[]
    }
  }
}

test.beforeEach(async ({ page }) => {
  const state = initialState()
  for (const languageId of ['ru', 'fr', 'pt-BR', 'it'])
    state.phrases.push({
      ...state.phrases[0],
      id: `voice-${languageId}`,
      languageId,
      text: `Frase ${languageId}`,
    })
  await page.addInitScript((seed) => {
    localStorage.setItem('polyglot.state.v1', JSON.stringify(seed))
    window.speechTest = { voices: [{ name: 'Russian', lang: 'ru-RU' }], spoken: [] }
    const synth = new EventTarget()
    Object.assign(synth, {
      getVoices: () => window.speechTest.voices,
      cancel: () => {},
      resume: () => {},
      speak: (u: { text: string; lang: string; voice: { name: string } }) =>
        window.speechTest.spoken.push({ text: u.text, lang: u.lang, voice: u.voice.name }),
    })
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        text: string
        constructor(text: string) {
          this.text = text
        }
      },
      configurable: true,
    })
  }, state)
})

test('available voices speak in all five languages, preferring the exact Portuguese locale', async ({
  page,
}) => {
  await page.goto('/')
  await page.evaluate(() => {
    window.speechTest.voices = [
      { name: 'Portugal', lang: 'pt-PT' },
      { name: 'Brasil', lang: 'pt-BR' },
      { name: 'German', lang: 'de-DE' },
      { name: 'Russian', lang: 'ru-RU' },
      { name: 'French', lang: 'fr-FR' },
      { name: 'Italian', lang: 'it-IT' },
    ]
  })
  for (const name of ['Alemán', 'Ruso', 'Francés', 'Portugués', 'Italiano']) {
    await page.getByRole('button', { name: `Seleccionar ${name}` }).click()
    await page
      .getByRole('button', { name: /^Escuchar / })
      .first()
      .click()
  }
  const spoken = await page.evaluate(() => window.speechTest.spoken)
  expect(spoken.map((u) => u.lang)).toEqual(['de-DE', 'ru-RU', 'fr-FR', 'pt-BR', 'it-IT'])
  expect(spoken[3].voice).toBe('Brasil')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('waits for asynchronously loaded voices rather than reporting a missing language', async ({
  page,
}) => {
  await page.goto('/')
  await page
    .getByRole('button', { name: /^Escuchar / })
    .first()
    .click()
  await expect(page.getByRole('status')).toHaveText('Comprobando voces disponibles…')
  await page.evaluate(() => {
    window.speechTest.voices.push({ name: 'German', lang: 'de_DE' })
    speechSynthesis.dispatchEvent(new Event('voiceschanged'))
  })
  await expect.poll(() => page.evaluate(() => window.speechTest.spoken.length)).toBe(1)
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('missing voices show installation help and retry plays after the voice becomes available', async ({
  page,
}) => {
  await page.goto('/')
  await page
    .getByRole('button', { name: /^Escuchar / })
    .first()
    .click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('dialog')).toContainText('Activa una voz de alemán')
  expect(await page.evaluate(() => window.speechTest.spoken.length)).toBe(0)
  await page.evaluate(() => {
    window.speechTest.voices.push({ name: 'German', lang: 'de-DE' })
  })
  await page.getByRole('button', { name: 'Volver a comprobar' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await page.evaluate(() => window.speechTest.spoken[0].lang)).toBe('de-DE')
})
