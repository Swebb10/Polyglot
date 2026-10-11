import { test, expect } from '@playwright/test'

test('dialogue drafts survive reload; reconstruction waits, hides source and saves comparison', async ({
  page,
}, testInfo) => {
  await page.clock.install({ time: new Date('2026-09-18T12:00:00Z') })
  await page.goto('/')
  await page.getByRole('button', { name: 'Diálogos', exact: true }).click()
  await page.getByRole('button', { name: 'Empezar diálogo' }).first().click()
  await expect(
    page.getByText('Hallo! Ich heiße Anna. Wie heißt du?', { exact: true }),
  ).toBeVisible()
  await page.getByText('Ver traducción de referencia').first().click()
  await expect(
    page.getByText('¡Hola! Me llamo Anna. ¿Cómo te llamas?', { exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Comprendido: traducir al español' }).click()
  await expect(
    page.getByRole('button', { name: 'Guardar traducción y esperar 24 horas' }),
  ).toBeDisabled()
  await page.getByLabel('Tu traducción al español · 1').fill('Hola, me llamo Anna. ¿Y tú?')
  await page.reload()
  await page.getByRole('button', { name: 'Diálogos', exact: true }).click()
  await page.getByRole('button', { name: 'Continuar diálogo' }).click()
  await expect(page.getByLabel('Tu traducción al español · 1')).toHaveValue(
    'Hola, me llamo Anna. ¿Y tú?',
  )
  for (let i = 2; i <= 4; i++)
    await page.getByLabel(`Tu traducción al español · ${i}`).fill(`Mi traducción ${i}`)
  await page.getByRole('button', { name: 'Guardar traducción y esperar 24 horas' }).click()
  await expect(
    page.getByRole('button', { name: 'Reconstruir en alemán', exact: true }),
  ).toBeDisabled()
  await page.clock.fastForward(24 * 60 * 60 * 1000 + 30000)
  await page.getByRole('button', { name: 'Reconstruir en alemán', exact: true }).click()
  await expect(page.getByText('Hallo! Ich heiße Anna. Wie heißt du?', { exact: true })).toHaveCount(
    0,
  )
  await expect(page.getByRole('button', { name: /Escuchar intervención/ })).toHaveCount(0)
  await expect(page.getByText('Hola, me llamo Anna. ¿Y tú?', { exact: true })).toBeVisible()
  await page.getByLabel('Tu reconstrucción en alemán · 1').fill('Hallo! Ich bin Anna.')
  await page.reload()
  await page.getByRole('button', { name: 'Diálogos', exact: true }).click()
  await page.getByRole('button', { name: 'Continuar diálogo' }).click()
  await expect(page.getByLabel('Tu reconstrucción en alemán · 1')).toHaveValue(
    'Hallo! Ich bin Anna.',
  )
  for (let i = 2; i <= 4; i++) await page.getByLabel(`Tu reconstrucción en alemán · ${i}`).fill('…')
  await page.getByRole('button', { name: 'Comparar con el original' }).click()
  await expect(
    page.getByText('Hallo! Ich heiße Anna. Wie heißt du?', { exact: true }),
  ).toBeVisible()
  await expect(page.getByText('Hallo! Ich bin Anna.', { exact: true })).toBeVisible()
  await page.getByLabel('Mis dudas y descubrimientos').fill('Repasar el orden de las palabras.')
  await page.getByRole('button', { name: 'Completar diálogo', exact: true }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Diálogos', exact: true }).click()
  await expect(page.getByText(/1 de 7 diálogos completados/)).toBeVisible()
  await page.getByRole('button', { name: 'Ver mi trabajo' }).click()
  await expect(page.getByLabel('Mis dudas y descubrimientos')).toHaveValue(
    'Repasar el orden de las palabras.',
  )
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportar mi progreso' }).click()
  const download = await downloadPromise
  const stream = await download.createReadStream()
  const chunks = []
  for await (const chunk of stream!) chunks.push(chunk)
  const saved = JSON.parse(Buffer.concat(chunks).toString())
  expect(saved.dialogues['de-introductions-1'].stage).toBe('completed')
  expect(saved.dialogues['de-introductions-1'].notes).toBe('Repasar el orden de las palabras.')
  expect(saved.cards).toEqual({})
  await page.getByLabel('Mis dudas y descubrimientos').fill('Cambio posterior a la copia')
  await page.locator('input[type=file]').setInputFiles({
    name: 'dialogues.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(saved)),
  })
  await page.getByRole('button', { name: 'Restaurar copia', exact: true }).click()
  await page.getByRole('button', { name: 'Diálogos', exact: true }).click()
  await page.getByRole('button', { name: 'Ver mi trabajo' }).click()
  await expect(page.getByLabel('Mis dudas y descubrimientos')).toHaveValue(
    'Repasar el orden de las palabras.',
  )
  await page.screenshot({ path: testInfo.outputPath('dialogue-desktop.png'), fullPage: true })
})

test('mobile layout and language separation', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Seleccionar Ruso' }).click()
  await page.getByRole('button', { name: 'Diálogos', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Empezar diálogo' })).toHaveCount(4)
  await page.getByRole('button', { name: 'Empezar diálogo' }).first().click()
  await expect(page.getByText('Добрый день. У вас есть бронь?', { exact: true })).toBeVisible()
  await expect(
    page.getByText('Guten Tag. Haben Sie eine Reservierung?', { exact: true }),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'Seleccionar Alemán' }).click()
  await page.getByRole('button', { name: 'Diálogos', exact: true }).click()
  await page.getByRole('button', { name: 'Empezar diálogo' }).first().click()
  await page.getByRole('button', { name: 'Comprendido: traducir al español' }).click()
  await page.getByLabel('Tu traducción al español · 1').fill('Mi borrador móvil')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await page.screenshot({ path: testInfo.outputPath('dialogue-mobile.png'), fullPage: true })
})
