import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const calls: { text: string; rate: number }[] = []
    let cancels = 0
    const synth = new EventTarget()
    Object.assign(synth, {
      getVoices: () => [{ name: 'German', lang: 'de-DE' }],
      cancel: () => {
        cancels++
      },
      resume: () => {},
      speak: (utterance: { text: string; rate: number }) =>
        calls.push({ text: utterance.text, rate: utterance.rate }),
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
    Object.assign(window, { listeningAudioTest: { calls, cancels: () => cancels } })
  })
})

test('listening hides text, saves choices, gives feedback and restores backup', async ({
  page,
}, testInfo) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Escucha', exact: true }).click()
  await page.getByRole('button', { name: 'Empezar escucha' }).first().click()
  await expect(
    page.getByText('Ich hätte gern zwei Brötchen und ein Brot, bitte.', { exact: true }),
  ).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Ver transcripción completa' })).toHaveCount(0)
  await page.getByLabel('Velocidad').selectOption('0.75')
  await page.getByRole('button', { name: 'Escuchar conversación', exact: true }).click()
  await expect(page.getByText('Reproduciendo…', { exact: true })).toBeVisible()
  const call = await page.evaluate(
    () =>
      (window as unknown as { listeningAudioTest: { calls: { text: string; rate: number }[] } })
        .listeningAudioTest.calls[0],
  )
  expect(call.rate).toBe(0.75)
  expect(call.text).toContain('zwei Brötchen')
  await page.getByRole('button', { name: 'Detener audio' }).click()
  await expect(
    page.getByRole('button', { name: 'Guardar idea general y continuar' }),
  ).toBeDisabled()
  await page.getByLabel('Comprando algo de comer', { exact: true }).check()
  await page.reload()
  await page.getByRole('button', { name: 'Escucha', exact: true }).click()
  await page.getByRole('button', { name: 'Continuar escucha' }).click()
  await expect(page.getByLabel('Comprando algo de comer', { exact: true })).toBeChecked()
  await page.getByRole('button', { name: 'Guardar idea general y continuar' }).click()
  await page.getByLabel('Uno', { exact: true }).check()
  await page.getByLabel('No', { exact: true }).check()
  await page.getByRole('button', { name: 'Comprobar respuestas' }).click()
  await expect(
    page.getByRole('heading', { name: 'Resultado de esta práctica: 2 / 3' }),
  ).toBeVisible()
  await expect(page.getByText('Respuesta correcta: Dos')).toBeVisible()
  await page.getByRole('button', { name: 'Ver transcripción completa' }).click()
  await expect(
    page.getByText('Ich hätte gern zwei Brötchen und ein Brot, bitte.', { exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Escuchar fragmento 2', exact: true }).click()
  await page.getByLabel('Lo que descubrí al escuchar').fill('Zwei significa dos.')
  await page.getByRole('button', { name: 'Completar escucha', exact: true }).click()
  const backup = await page.evaluate(() => localStorage.getItem('polyglot.state.v1')!)
  const saved = JSON.parse(backup)
  expect(saved.listening['de-listening-bakery-1'].stage).toBe('completed')
  expect(saved.dialogues).toEqual({})
  expect(saved.cards).toEqual({})
  await page.getByLabel('Lo que descubrí al escuchar').fill('Cambio posterior')
  await page.locator('input[type=file]').setInputFiles({
    name: 'listening.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backup),
  })
  await page.getByRole('button', { name: 'Restaurar copia', exact: true }).click()
  await page.getByRole('button', { name: 'Escucha', exact: true }).click()
  await expect(page.getByText(/1 de 7 prácticas completadas/)).toBeVisible()
  await page.getByRole('button', { name: 'Ver mi práctica' }).click()
  await expect(page.getByLabel('Lo que descubrí al escuchar')).toHaveValue('Zwei significa dos.')
  await page.screenshot({ path: testInfo.outputPath('listening-desktop.png'), fullPage: true })
})

test('mobile audio stops on navigation and languages remain separate', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Escucha', exact: true }).click()
  await page.getByRole('button', { name: 'Empezar escucha' }).first().click()
  await page.getByRole('button', { name: 'Escuchar conversación', exact: true }).click()
  await expect(page.getByText('Reproduciendo…', { exact: true })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('listening-mobile.png'), fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const before = await page.evaluate(() =>
    (
      window as unknown as { listeningAudioTest: { cancels: () => number } }
    ).listeningAudioTest.cancels(),
  )
  await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  expect(
    await page.evaluate(() =>
      (
        window as unknown as { listeningAudioTest: { cancels: () => number } }
      ).listeningAudioTest.cancels(),
    ),
  ).toBeGreaterThan(before)
  await page.getByRole('button', { name: 'Seleccionar Ruso' }).click()
  await page.getByRole('button', { name: 'Escucha', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Empezar escucha' })).toHaveCount(4)
  await expect(page.getByText(/0 de 4 prácticas completadas/)).toBeVisible()
})

test('missing voice shows help without disclosing transcript', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    speechSynthesis.getVoices = () => []
  })
  await page.getByRole('button', { name: 'Escucha', exact: true }).click()
  await page.getByRole('button', { name: 'Empezar escucha' }).first().click()
  await page.getByRole('button', { name: 'Escuchar conversación', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('Activa una voz de alemán')
  await expect(
    page.getByText('Ich hätte gern zwei Brötchen und ein Brot, bitte.', { exact: true }),
  ).toHaveCount(0)
})
