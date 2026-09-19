import { test, expect } from '@playwright/test'
import { initialState } from '../../src/engine'
import { dialogues, newDialogueProgress } from '../../src/dialogueEngine'
import { listeningExercises, newListeningProgress } from '../../src/listeningEngine'
import { personalLessons, newPersonalProgress } from '../../src/personalEngine'

test('skills shows saved evidence, recordings and separate language totals', async ({
  page,
}, testInfo) => {
  const seed = initialState()
  const at = '2026-09-18T12:00:00.000Z'
  seed.dialogues[dialogues[0].id] = {
    ...newDialogueProgress(dialogues[0]),
    stage: 'completed',
    translations: dialogues[0].lines.map(() => 'Hola'),
    reconstruction: dialogues[0].lines.map(() => 'Hallo'),
    readyAt: at,
    completedAt: at,
  }
  seed.listening[listeningExercises[0].id] = {
    ...newListeningProgress(listeningExercises[0]),
    stage: 'completed',
    answers: [1, 0, 0],
    completedAt: at,
  }
  seed.personal[personalLessons[0].id] = {
    ...newPersonalProgress(personalLessons[0]),
    stage: 'completed',
    answers: ['Ich', 'lerne', 'Deutsch'],
    text: 'Ich lerne Deutsch.',
    spoken: true,
    completedAt: at,
  }
  await page.goto('/')
  await page.evaluate(
    async ({ seed, at }) => {
      localStorage.setItem('polyglot.state.v1', JSON.stringify(seed))
      await new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('polyglot.recordings', 1)
        open.onupgradeneeded = () => open.result.createObjectStore('recordings', { keyPath: 'id' })
        open.onsuccess = () => {
          const db = open.result
          const tx = db.transaction('recordings', 'readwrite')
          tx.objectStore('recordings').add({
            id: 'sample',
            languageId: 'de',
            phraseId: 'de-starter-1',
            text: 'Ich lerne Deutsch.',
            translation: 'Estudio alemán',
            duration: 2,
            notes: '',
            createdAt: at,
            audio: new Blob(['sample'], { type: 'audio/webm' }),
          })
          tx.oncomplete = () => {
            db.close()
            resolve()
          }
          tx.onerror = () => reject(tx.error)
        }
      })
    },
    { seed, at },
  )
  await page.reload()
  await page.getByRole('button', { name: 'Mi progreso', exact: true }).click()
  const section = page.getByRole('region', { name: 'Progreso por habilidades' })
  await expect(
    section.getByText('2 de 3 respuestas correctas en prácticas comprobadas.'),
  ).toBeVisible()
  await expect(section.getByText('1 grabaciones guardadas')).toBeVisible()
  await expect(
    section.getByText('1 textos propios · 1 intentos orales indicados por ti.'),
  ).toBeVisible()
  await section.getByText('Ver diálogos completados').click()
  await expect(section.getByText('Nos conocemos', { exact: false })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('skills-desktop.png'), fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('skills-mobile.png'), fullPage: true })
  await section.getByRole('button', { name: 'Ir a Mi vida' }).click()
  await expect(page.getByRole('heading', { name: 'Habla de tu vida' })).toBeVisible()
  await page.getByRole('button', { name: 'Seleccionar Ruso' }).click()
  await page.getByRole('button', { name: 'Mi progreso', exact: true }).click()
  await expect(section.getByText('0 grabaciones guardadas')).toBeVisible()
  await expect(section.getByText('Todavía no has comprobado respuestas de escucha.')).toBeVisible()
})

test('unavailable recordings are not displayed as zero', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    indexedDB.open = () => {
      throw new Error('blocked')
    }
  })
  await page.getByRole('button', { name: 'Mi progreso', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Su cantidad no está disponible')
  await expect(page.getByText('0 grabaciones guardadas')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Comprensión auditiva' })).toBeVisible()
})
