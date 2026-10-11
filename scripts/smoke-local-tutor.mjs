// Opt-in real browser inference. Stores only public model files in a dedicated test profile.
// Start Vite on 5175 first. Run: node scripts/smoke-local-tutor.mjs
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
await mkdir('test-results', { recursive: true })
const context = await chromium.launchPersistentContext('node_modules/.cache/tutor-smoke', {
  channel: 'chrome',
  headless: true,
  args: process.env.TUTOR_AUDIO_FIXTURE
    ? [
        '--use-fake-device-for-media-stream',
        '--use-fake-ui-for-media-stream',
        `--use-file-for-fake-audio-capture=${resolve(process.env.TUTOR_AUDIO_FIXTURE)}`,
      ]
    : [],
})
const page = await context.newPage()
page.on('console', (message) => {
  if (message.type() === 'error') console.log('browser:', message.text().slice(0, 400))
})
page.on('pageerror', (error) => console.log('pageerror:', error.message))
page.on('requestfailed', (request) =>
  console.log('failed:', request.url(), request.failure()?.errorText),
)
let externalAfterLoad = []
let checking = false
page.on('request', (request) => {
  if (checking && !request.url().startsWith('http://127.0.0.1:5175'))
    externalAfterLoad.push(request.url())
})
try {
  await page.goto('http://127.0.0.1:5175/')
  await page.getByRole('button', { name: 'Tutor IA', exact: true }).click()
  await page.getByLabel('Acepto descargar los modelos gratuitos').check()
  await page.getByRole('button', { name: 'Cargar tutor local', exact: true }).click()
  console.log('Loading real chat model (first run downloads ~550 MB)…')
  await page
    .getByRole('button', { name: 'Chat preparado', exact: true })
    .waitFor({ timeout: 900000 })
  console.log('Chat model ready')
  checking = true
  await page.getByLabel('Tu mensaje', { exact: true }).fill('Hallo! Ich heiße Luis. Wie heißt du?')
  const started = Date.now()
  await page.getByRole('button', { name: 'Enviar mensaje', exact: true }).click()
  await page.locator('.tutor-messages .assistant').first().waitFor({ timeout: 180000 })
  console.log(
    'Real response:',
    await page.locator('.tutor-messages .assistant p').first().textContent(),
    'ms:',
    Date.now() - started,
  )
  console.log('External requests during generation:', externalAfterLoad)
  if (externalAfterLoad.length) throw new Error('Unexpected external request during generation')
  checking = false
  await page.getByRole('button', { name: 'Preparar dictado local (+50 MB)', exact: true }).click()
  await page
    .getByRole('button', { name: 'Dictado preparado', exact: true })
    .waitFor({ timeout: 900000 })
  console.log('Real whisper model ready')
  if (process.env.TUTOR_AUDIO_FIXTURE) {
    checking = true
    externalAfterLoad = []
    await page.getByRole('button', { name: 'Grabar mensaje', exact: true }).click()
    await page.getByText('Grabando · 6 / 30 s', { exact: true }).waitFor()
    await page.getByRole('button', { name: 'Detener grabación', exact: true }).click()
    await page.getByRole('button', { name: 'Transcribir grabación', exact: true }).click()
    await page.waitForFunction(
      () => document.querySelector('.tutor textarea')?.value?.length > 0,
      undefined,
      { timeout: 180000 },
    )
    const transcription = await page.getByLabel('Tu mensaje', { exact: true }).inputValue()
    console.log('Real transcription:', transcription)
    if (!transcription.toLowerCase().includes('deutsch'))
      throw new Error('Fixture transcription did not recognize Deutsch')
    console.log('External requests during transcription:', externalAfterLoad)
    if (externalAfterLoad.length)
      throw new Error('Unexpected external request during transcription')
    checking = false
  }
  await page.screenshot({ path: 'test-results/local-tutor-real.png', fullPage: true })
  console.log('REAL_BROWSER_SMOKE_PASS')
} finally {
  await context.close()
}
