import { test, expect, type Page } from '@playwright/test'

test.use({
  launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
})
async function setup(page: Page) {
  await page.addInitScript(() => {
    const state = {
      requests: [] as { action: string; samples?: Float32Array }[],
      stopped: 0,
      hold: false,
      fail: false,
      track: null as MediaStreamTrack | null,
    }
    class FakeWorker {
      onmessage: ((event: { data: unknown }) => void) | null = null
      onerror = null
      postMessage(request: {
        id: number
        action: string
        review?: boolean
        samples?: Float32Array
      }) {
        state.requests.push(request)
        if (state.hold) return
        setTimeout(
          () =>
            this.onmessage?.({
              data: {
                id: request.id,
                type: state.fail ? 'error' : 'result',
                text: state.fail
                  ? 'Fallo local de prueba.'
                  : request.action === 'transcribe'
                    ? 'Ich lerne Deutsch.'
                    : request.action === 'reply'
                      ? request.review
                        ? 'Practicaste alemán. Comprueba el verbo.'
                        : 'Hallo! Wie heißt du?'
                      : '',
              },
            }),
          20,
        )
      }
      terminate() {
        state.stopped++
      }
    }
    Object.defineProperty(window, 'Worker', { value: FakeWorker, configurable: true })
    Object.assign(window, { localTutorTest: state })
    const get = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    navigator.mediaDevices.getUserMedia = async (options) => {
      const stream = await get(options)
      state.track = stream.getTracks()[0]
      return stream
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Tutor IA', exact: true }).click()
}
async function load(page: Page, voice = false) {
  await page.getByLabel('Acepto descargar los modelos gratuitos').check()
  await page.getByRole('button', { name: 'Cargar tutor local', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Chat preparado', exact: true })).toBeVisible()
  if (voice) {
    await page.getByRole('button', { name: 'Preparar dictado local (+50 MB)', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Dictado preparado', exact: true })).toBeVisible()
  }
}
test('requires explicit download, supports chat, review and export without API calls', async ({
  page,
}, testInfo) => {
  const api: string[] = []
  page.on('request', (request) => {
    if (request.url().includes('/api/')) api.push(request.url())
  })
  await setup(page)
  await expect(page.getByRole('button', { name: 'Cargar tutor local', exact: true })).toBeDisabled()
  expect(await page.evaluate(() => (window as any).localTutorTest.requests)).toEqual([])
  await load(page)
  await page.getByLabel('Tu mensaje', { exact: true }).fill('Ich heiße Luis.')
  await page.getByRole('button', { name: 'Enviar mensaje', exact: true }).click()
  await expect(page.getByText('Hallo! Wie heißt du?', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Revisar últimos turnos', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Tu revisión', exact: true })).toBeVisible()
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar conversación', exact: true }).click()
  expect((await downloading).suggestedFilename()).toBe('polyglot-tutor-local.txt')
  expect(api).toEqual([])
  await page.screenshot({ path: testInfo.outputPath('tutor-local-desktop.png'), fullPage: true })
})
test('records, locally transcribes an editable draft and releases the microphone', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await setup(page)
  await load(page, true)
  await page.getByRole('button', { name: 'Grabar mensaje', exact: true }).click()
  await expect(page.getByText('Grabando · 1 / 30 s', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Detener grabación', exact: true }).click()
  await page.getByRole('button', { name: 'Transcribir grabación', exact: true }).click()
  await expect(page.getByLabel('Tu mensaje', { exact: true })).toHaveValue('Ich lerne Deutsch.')
  expect(await page.evaluate(() => (window as any).localTutorTest.track.readyState)).toBe('ended')
  expect(
    await page.evaluate(() =>
      (window as any).localTutorTest.requests.some((r: any) => r.action === 'reply'),
    ),
  ).toBe(false)
  await page.getByLabel('Tu mensaje', { exact: true }).fill('Ich lerne Deutsch jeden Tag.')
  await page.getByRole('button', { name: 'Enviar mensaje', exact: true }).click()
  await expect(page.getByText('Ich lerne Deutsch jeden Tag.', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('tutor-local-mobile.png'), fullPage: true })
})
test('cancellation and failure preserve the draft, and navigation releases the worker', async ({
  page,
}) => {
  await setup(page)
  await load(page)
  await page.evaluate(() => {
    ;(window as any).localTutorTest.hold = true
  })
  await page.getByLabel('Tu mensaje', { exact: true }).fill('Mi borrador')
  await page.getByRole('button', { name: 'Enviar mensaje', exact: true }).click()
  await page.getByRole('button', { name: 'Cancelar operación', exact: true }).click()
  await expect(page.getByLabel('Tu mensaje', { exact: true })).toHaveValue('Mi borrador')
  await page.evaluate(() => {
    ;(window as any).localTutorTest.hold = false
  })
  await page.getByRole('button', { name: 'Cargar tutor local', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Chat preparado', exact: true })).toBeVisible()
  await page.evaluate(() => {
    ;(window as any).localTutorTest.fail = true
  })
  await page.getByRole('button', { name: 'Enviar mensaje', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Fallo local')
  await expect(page.getByLabel('Tu mensaje', { exact: true })).toHaveValue('Mi borrador')
  await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  expect(await page.evaluate(() => (window as any).localTutorTest.stopped)).toBe(2)
})
test('clearing model cache preserves study data and other caches', async ({ page }) => {
  await setup(page)
  await page.evaluate(async () => {
    const own = await caches.open('polyglot-local-models-v1')
    await own.put('/fake-model', new Response('model'))
    const other = await caches.open('other-cache')
    await other.put('/other', new Response('keep'))
  })
  const before = await page.evaluate(() => localStorage.getItem('polyglot.state.v1'))
  await page.getByText('Privacidad y almacenamiento', { exact: true }).click()
  await page.getByRole('button', { name: 'Borrar modelos descargados', exact: true }).click()
  await page.getByRole('button', { name: 'Sí, borrar modelos', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('eliminados')
  expect(await page.evaluate(() => caches.keys())).toEqual(['other-cache'])
  expect(await page.evaluate(() => localStorage.getItem('polyglot.state.v1'))).toBe(before)
})

test('passes the selected language to the local tutor and microphone settings', async ({
  page,
}) => {
  await setup(page)
  for (const [name, id, speech] of [
    ['Alemán', 'de', 'german'],
    ['Ruso', 'ru', 'russian'],
    ['Francés', 'fr', 'french'],
    ['Italiano', 'it', 'italian'],
    ['Portugués', 'pt-BR', 'portuguese'],
  ]) {
    await page.getByRole('button', { name: `Seleccionar ${name}`, exact: true }).click()
    await page.getByRole('button', { name: 'Tutor IA', exact: true }).click()
    await expect(page.getByLabel('Idioma de lectura')).toHaveValue(id)
    await expect(page.getByLabel('Idioma que vas a hablar')).toHaveValue(speech)
    await load(page)
    await page.getByLabel('Tu mensaje', { exact: true }).fill('Hola, quiero practicar.')
    await page.getByRole('button', { name: 'Enviar mensaje', exact: true }).click()
    await expect(page.getByText('Hallo! Wie heißt du?', { exact: true })).toBeVisible()
    const requests = await page.evaluate(() => (window as any).localTutorTest.requests)
    expect(requests.at(-1)).toMatchObject({ action: 'reply', languageId: id })
  }
})
