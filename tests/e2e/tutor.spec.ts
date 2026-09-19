import { test, expect, type Page } from '@playwright/test'

async function mockTutor(page: Page, configured = true) {
  const calls: { action: string; mode?: string }[] = []
  await page.route('**/api/tutor', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ json: { configured, durationSeconds: 300 } })
      return
    }
    const data = route.request().postDataJSON()
    calls.push(data)
    await route.fulfill({
      json:
        data.action === 'start'
          ? { sdp: 'v=0\r\nmock-answer', ticket: 'test-ticket', durationSeconds: 300 }
          : { stopped: true },
    })
  })
  await page.addInitScript(() => {
    const state = {
      micRequests: 0,
      track: {
        enabled: true,
        readyState: 'live',
        stop() {
          this.readyState = 'ended'
        },
      },
      sent: [] as Record<string, unknown>[],
    }
    let count = 0
    class Channel {
      readyState = 'open'
      onmessage: ((event: { data: string }) => void) | null = null
      onclose: (() => void) | null = null
      onerror = null
      emit(event: unknown) {
        this.onmessage?.({ data: JSON.stringify(event) })
      }
      send(raw: string) {
        const event = JSON.parse(raw)
        state.sent.push(event)
        if (event.type === 'response.create') {
          const id = `response-${++count}`
          const review = event.response.metadata?.polyglot_review === 'true'
          const text = review
            ? 'Practicaste presentarte. Recuerda: Ich lerne Deutsch.'
            : 'Hallo! Wie heißt du?'
          setTimeout(() => {
            this.emit({
              type: 'response.created',
              response: { id, metadata: event.response.metadata },
            })
            this.emit({
              type: 'response.output_text.delta',
              item_id: `assistant-${count}`,
              delta: text,
            })
            this.emit({
              type: 'response.done',
              response: {
                id,
                status: 'completed',
                metadata: event.response.metadata,
                output: [{ id: `assistant-${count}`, role: 'assistant', content: [{ text }] }],
              },
            })
          }, 10)
        }
      }
      close() {
        this.readyState = 'closed'
        this.onclose?.()
      }
    }
    class Peer {
      channel = new Channel()
      connectionState = 'connected'
      ontrack = null
      onconnectionstatechange: (() => void) | null = null
      addTrack() {}
      addTransceiver() {}
      createDataChannel() {
        return this.channel
      }
      async createOffer() {
        return { type: 'offer', sdp: 'v=0\r\nmock-offer' }
      }
      async setLocalDescription() {}
      async setRemoteDescription() {
        setTimeout(() => this.channel.emit({ type: 'session.created' }), 10)
      }
      close() {
        this.connectionState = 'closed'
        this.onconnectionstatechange?.()
      }
    }
    Object.defineProperty(window, 'RTCPeerConnection', { value: Peer, configurable: true })
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        state.micRequests++
        state.track.readyState = 'live'
        return { getTracks: () => [state.track], getAudioTracks: () => [state.track] }
      },
      configurable: true,
    })
    Object.assign(window, { tutorTest: state })
  })
  return calls
}
async function open(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Tutor IA', exact: true }).click()
}
async function start(page: Page, mode = 'voice') {
  await page.getByLabel('Modo', { exact: true }).selectOption(mode)
  await page.getByLabel('Código privado de Polyglot').fill('my-private-access-code-for-tests')
  await page.getByLabel('Acepto enviar mi voz o mensajes').check()
  await page.getByRole('button', { name: 'Iniciar conversación', exact: true }).click()
  await expect(page.getByText('Hallo! Wie heißt du?', { exact: true })).toBeVisible()
}

test('voice session supports text, mute, final review and downloadable transcript', async ({
  page,
}, testInfo) => {
  const calls = await mockTutor(page)
  await open(page)
  await expect(
    page.getByRole('button', { name: 'Iniciar conversación', exact: true }),
  ).toBeDisabled()
  await start(page)
  await page.getByRole('button', { name: 'Silenciar micrófono' }).click()
  expect(
    await page.evaluate(
      () =>
        (window as unknown as { tutorTest: { track: { enabled: boolean } } }).tutorTest.track
          .enabled,
    ),
  ).toBe(false)
  await page.getByLabel('Mensaje de apoyo').fill('Ich heiße Luis.')
  await page.getByRole('button', { name: 'Enviar mensaje' }).click()
  await expect(page.getByText('Ich heiße Luis.', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Ayuda en español' }).click()
  await expect(page.getByText('Necesito ayuda en español.', { exact: false }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Terminar y revisar' }).click()
  await expect(page.getByRole('heading', { name: 'Tu revisión' })).toBeVisible()
  await expect(
    page.getByText('Practicaste presentarte. Recuerda: Ich lerne Deutsch.', { exact: true }),
  ).toBeVisible()
  expect(calls.some((call) => call.action === 'stop')).toBe(true)
  expect(
    await page.evaluate(
      () =>
        (window as unknown as { tutorTest: { track: { readyState: string } } }).tutorTest.track
          .readyState,
    ),
  ).toBe('ended')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar conversación y revisión' }).click()
  const stream = await (await downloadPromise).createReadStream()
  const chunks = []
  for await (const chunk of stream!) chunks.push(chunk)
  const text = Buffer.concat(chunks).toString()
  expect(text).toContain('Ich heiße Luis.')
  expect(text).toContain('Practicaste presentarte')
  expect(text).not.toContain('my-private-access-code')
  await page.screenshot({ path: testInfo.outputPath('tutor-desktop.png'), fullPage: true })
})

test('text mode uses no microphone, timer ends session, mobile has no overflow', async ({
  page,
}, testInfo) => {
  await page.clock.install()
  const calls = await mockTutor(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page)
  await start(page, 'text')
  expect(
    await page.evaluate(
      () => (window as unknown as { tutorTest: { micRequests: number } }).tutorTest.micRequests,
    ),
  ).toBe(0)
  expect(calls[0].mode).toBe('text')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('tutor-mobile.png'), fullPage: true })
  await page.clock.fastForward(270000)
  await expect(page.getByRole('heading', { name: 'Tu revisión' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Iniciar otra conversación' })).toBeVisible()
})

test('leaving closes the connection, no access code is stored', async ({ page }) => {
  const calls = await mockTutor(page)
  await open(page)
  await start(page)
  await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  await expect.poll(() => calls.filter((call) => call.action === 'stop').length).toBe(1)
  expect(
    await page.evaluate(
      () =>
        (window as unknown as { tutorTest: { track: { readyState: string } } }).tutorTest.track
          .readyState,
    ),
  ).toBe('ended')
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    'my-private-access-code',
  )
})

test('missing setup is explicit and German-only scope is clear', async ({ page }) => {
  await mockTutor(page, false)
  await open(page)
  await expect(page.getByRole('heading', { name: 'Falta activar el Tutor IA' })).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Iniciar conversación', exact: true }),
  ).toBeDisabled()
  await page.getByRole('button', { name: 'Seleccionar Ruso' }).click()
  await page.getByRole('button', { name: 'Tutor IA', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'El tutor comienza en alemán' })).toBeVisible()
})

test('API rejection releases the microphone and permits another attempt', async ({ page }) => {
  await mockTutor(page)
  await page.route('**/api/tutor', async (route) => {
    await route.fulfill(
      route.request().method() === 'GET'
        ? { json: { configured: true } }
        : { status: 401, json: { error: 'Código de acceso incorrecto.' } },
    )
  })
  await open(page)
  await page.getByLabel('Código privado de Polyglot').fill('wrong')
  await page.getByLabel('Acepto enviar mi voz o mensajes').check()
  await page.getByRole('button', { name: 'Iniciar conversación', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Código de acceso incorrecto.')
  expect(
    await page.evaluate(
      () =>
        (window as unknown as { tutorTest: { track: { readyState: string } } }).tutorTest.track
          .readyState,
    ),
  ).toBe('ended')
  await expect(
    page.getByRole('button', { name: 'Iniciar conversación', exact: true }),
  ).toBeEnabled()
})

test('cancelling a pending start closes the remote call when its reply arrives', async ({ page }) => {
  const calls = await mockTutor(page)
  let release!: () => void
  const pending = new Promise<void>((resolve) => { release = resolve })
  let requested = false
  await page.route('**/api/tutor', async (route) => {
    if (route.request().method() !== 'POST' || route.request().postDataJSON().action !== 'start') {
      await route.fallback()
      return
    }
    requested = true
    await pending
    await route.fulfill({ json: { sdp: 'v=0\r\nlate-answer', ticket: 'late-ticket' } })
  })
  await open(page)
  await page.getByLabel('Código privado de Polyglot').fill('my-private-access-code-for-tests')
  await page.getByLabel('Acepto enviar mi voz o mensajes').check()
  await page.getByRole('button', { name: 'Iniciar conversación', exact: true }).click()
  await expect.poll(() => requested).toBe(true)
  await page.getByRole('button', { name: 'Cancelar conexión' }).click()
  expect(await page.evaluate(() =>
    (window as unknown as { tutorTest: { track: { readyState: string } } }).tutorTest.track.readyState,
  )).toBe('ended')
  release()
  await expect.poll(() => calls.filter((call) => call.action === 'stop').length).toBe(1)
  await expect(page.getByText('Hallo! Wie heißt du?', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Iniciar conversación', exact: true })).toBeEnabled()
})
