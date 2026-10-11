import { test, expect } from '@playwright/test'

test('personal production saves drafts, completes, restores backup and opens pronunciation', async ({
  page,
}, testInfo) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Mi vida', exact: true }).click()
  await page.getByRole('button', { name: 'Empezar práctica', exact: true }).first().click()
  await expect(page.getByRole('button', { name: 'Pasar a mi reto personal' })).toBeDisabled()
  await page.getByText('Necesito una pista', { exact: true }).first().click()
  await expect(page.getByText('Ich lerne …', { exact: true })).toBeVisible()
  await page.getByLabel('1. ¿Qué idioma estudias tú?').fill('Ich lerne Deutsch.')
  await page.reload()
  await page.getByRole('button', { name: 'Mi vida', exact: true }).click()
  await page.getByRole('button', { name: 'Continuar práctica' }).click()
  await expect(page.getByLabel('1. ¿Qué idioma estudias tú?')).toHaveValue('Ich lerne Deutsch.')
  await page.getByLabel('2. Añade cuándo estudias.').fill('Ich lerne am Abend.')
  await page
    .getByLabel('3. Pregunta a otra persona qué idioma estudia.')
    .fill('Welche Sprache lernst du?')
  await page.getByRole('button', { name: 'Pasar a mi reto personal' }).click()
  await page
    .getByLabel('Mi texto en alemán')
    .fill('Ich lerne Deutsch am Abend. Welche Sprache lernst du?')
  await expect(page.getByRole('button', { name: 'Completar práctica personal' })).toBeDisabled()
  await page.getByLabel('Lo intenté en voz alta').check()
  await page.getByLabel('Mis dudas y próximos pasos').fill('Practicar las preguntas.')
  await page.getByRole('button', { name: 'Completar práctica personal' }).click()
  const backup = await page.evaluate(() => localStorage.getItem('polyglot.state.v1')!)
  expect(JSON.parse(backup).personal['de-my-learning-1'].stage).toBe('completed')
  await page.getByRole('button', { name: 'Revisar mi texto' }).click()
  await expect(page.getByLabel('Lo intenté en voz alta')).not.toBeChecked()
  await page.locator('input[type=file]').setInputFiles({
    name: 'personal.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backup),
  })
  await page.getByRole('button', { name: 'Restaurar copia', exact: true }).click()
  await page.getByRole('button', { name: 'Mi vida', exact: true }).click()
  await expect(page.getByText(/1 de 8 prácticas completadas/)).toBeVisible()
  await page.getByRole('button', { name: 'Ver mi texto' }).click()
  await expect(page.getByText('Practicar las preguntas.', { exact: true })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('personal-desktop.png'), fullPage: true })
  await page.getByRole('button', { name: 'Grabar este texto en Pronunciación' }).click()
  await expect(page.getByLabel('Frase para practicar')).toHaveValue('personal-de-my-learning-1')
  await expect(
    page.getByText('Texto personal sin corrección automática.', { exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Grabar mi voz', exact: true })).toBeVisible()
})

test('mobile hints and language separation', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Mi vida', exact: true }).click()
  await page.getByRole('button', { name: 'Empezar práctica', exact: true }).nth(2).click()
  await page.getByText('Ver un ejemplo', { exact: true }).first().click()
  await expect(page.getByText('Ich koche gern.', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('personal-mobile.png'), fullPage: true })
  await page.getByRole('button', { name: 'Seleccionar Ruso' }).click()
  await page.getByRole('button', { name: 'Mi vida', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Empezar práctica', exact: true })).toHaveCount(5)
  await page.getByRole('button', { name: 'Empezar práctica', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: 'Меня зовут Алекс.', exact: true })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Меня зовут Алекс.', exact: true }),
  ).toHaveAttribute('lang', 'ru')
  await expect(page.getByText('Ich koche gern.', { exact: true })).toHaveCount(0)
})
