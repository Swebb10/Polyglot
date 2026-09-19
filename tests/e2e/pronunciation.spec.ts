import { test, expect, type Page } from '@playwright/test'

test.use({
  launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] },
})

async function openPractice(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Pronunciación', exact: true }).click()
  await expect(page.getByText('Cargando grabaciones…')).toHaveCount(0)
}
async function record(page: Page) {
  await page.getByRole('button', { name: 'Grabar mi voz', exact: true }).click()
  await expect(page.getByText('Grabando · 1 / 60 s', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Detener grabación', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Guardar grabación', exact: true })).toBeVisible()
}

test('records playable audio, saves notes, survives reload and supports download and confirmed deletion', async ({
  page,
}, testInfo) => {
  await openPractice(page)
  await record(page)
  await expect
    .poll(() => page.locator('audio').evaluate((element: HTMLAudioElement) => element.readyState))
    .toBeGreaterThan(0)
  await page.locator('audio').evaluate((element: HTMLAudioElement) => element.play())
  await page.getByLabel('Notas de este intento').fill('Practicar la entonación de Deutsch.')
  await page.getByRole('button', { name: 'Guardar grabación', exact: true }).click()
  await expect(
    page.getByText('Grabación guardada en este navegador.', { exact: true }),
  ).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Pronunciación', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Mis grabaciones · 1' })).toBeVisible()
  await expect(page.getByText('Practicar la entonación de Deutsch.', { exact: true })).toBeVisible()
  await expect
    .poll(() => page.locator('audio').evaluate((element: HTMLAudioElement) => element.readyState))
    .toBeGreaterThan(0)
  await page.locator('audio').evaluate((element: HTMLAudioElement) => element.play())
  await page.screenshot({ path: testInfo.outputPath('pronunciation-desktop.png'), fullPage: true })
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar audio', exact: true }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/polyglot-voz-.*\.(webm|m4a|ogg)$/)
  const stream = await download.createReadStream()
  let size = 0
  for await (const chunk of stream!) size += chunk.length
  expect(size).toBeGreaterThan(0)
  await page.getByRole('button', { name: 'Seleccionar Ruso' }).click()
  await page.getByRole('button', { name: 'Pronunciación', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Mis grabaciones · 0' })).toBeVisible()
  await page.getByRole('button', { name: 'Seleccionar Alemán' }).click()
  await page.getByRole('button', { name: 'Pronunciación', exact: true }).click()
  await page.getByRole('button', { name: 'Eliminar grabación', exact: true }).click()
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await expect(page.locator('audio')).toHaveCount(1)
  await page.getByRole('button', { name: 'Eliminar grabación', exact: true }).click()
  await page.getByRole('button', { name: 'Sí, eliminar grabación', exact: true }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Pronunciación', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Mis grabaciones · 0' })).toBeVisible()
})

test('mobile recording releases the microphone when leaving', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    const get = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    navigator.mediaDevices.getUserMedia = async (constraints) => {
      const stream = await get(constraints)
      Object.assign(window, { recordingTrack: stream.getTracks()[0] })
      return stream
    }
  })
  await openPractice(page)
  await page.getByRole('button', { name: 'Grabar mi voz', exact: true }).click()
  await expect(page.getByText('Grabando · 1 / 60 s', { exact: true })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('pronunciation-mobile.png'), fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  expect(
    await page.evaluate(
      () => (window as unknown as { recordingTrack: MediaStreamTrack }).recordingTrack.readyState,
    ),
  ).toBe('ended')
})

test('permission denial is recoverable and failed storage preserves the draft', async ({
  page,
}) => {
  await openPractice(page)
  await page.evaluate(() => {
    const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    let first = true
    navigator.mediaDevices.getUserMedia = (constraints) => {
      if (first) {
        first = false
        return Promise.reject(new DOMException('Denied', 'NotAllowedError'))
      }
      return original(constraints)
    }
  })
  await page.getByRole('button', { name: 'Grabar mi voz', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('No se permitió usar el micrófono')
  await record(page)
  await page.evaluate(() => {
    IDBObjectStore.prototype.add = () => {
      throw new DOMException('Full', 'QuotaExceededError')
    }
  })
  await page.getByRole('button', { name: 'Guardar grabación', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('No se pudo guardar')
  await expect(page.getByRole('button', { name: 'Descargar intento' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Mis grabaciones · 0' })).toBeVisible()
})

test('cancelling a pending permission request releases a stream that arrives later', async ({
  page,
}) => {
  await openPractice(page)
  await page.evaluate(() => {
    const get = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    navigator.mediaDevices.getUserMedia = () =>
      new Promise((resolve) => {
        Object.assign(window, {
          finishMicrophone: async () => {
            const stream = await get({ audio: true })
            Object.assign(window, { lateTrack: stream.getTracks()[0] })
            resolve(stream)
          },
        })
      })
  })
  await page.getByRole('button', { name: 'Grabar mi voz', exact: true }).click()
  await page.getByRole('button', { name: 'Cancelar solicitud' }).click()
  await page.evaluate(() =>
    (window as unknown as { finishMicrophone: () => Promise<void> }).finishMicrophone(),
  )
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as { lateTrack: MediaStreamTrack }).lateTrack.readyState,
      ),
    )
    .toBe('ended')
  await expect(page.getByRole('button', { name: 'Grabar mi voz', exact: true })).toBeVisible()
})
