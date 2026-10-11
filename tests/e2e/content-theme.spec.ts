import { test, expect } from '@playwright/test'

test('all languages have vocabulary, dialogues, listening, personal prompts and a localized tutor', async ({
  page,
}) => {
  await page.goto('/')
  for (const name of ['Alemán', 'Ruso', 'Francés', 'Italiano', 'Portugués']) {
    await page.getByRole('button', { name: `Seleccionar ${name}`, exact: true }).click()
    await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
    await page.getByLabel('Filtrar frases').selectOption('vocabulary')
    await expect(page.locator('.library-card')).toHaveCount(25)
    await page.getByRole('button', { name: 'Diálogos', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Llegar al hotel', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Escucha', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Escucha 4', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Mi vida', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Así me presento', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Tutor IA', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: 'Prepara el tutor en este dispositivo' }),
    ).toBeVisible()
    await expect(page.getByLabel('Idioma de lectura')).toHaveValue(
      { Alemán: 'de', Ruso: 'ru', Francés: 'fr', Italiano: 'it', Portugués: 'pt-BR' }[name]!,
    )
  }
})

test('dark theme persists and covers study sections and mobile without overflow', async ({
  page,
}, testInfo) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Activar modo oscuro' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const background = await page
    .locator('html')
    .evaluate((node) => getComputedStyle(node).backgroundColor)
  expect(background).toBe('rgb(16, 27, 23)')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.screenshot({ path: testInfo.outputPath('dark-desktop.png'), fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  for (const section of [
    'Biblioteca',
    'Diálogos',
    'Escucha',
    'Pronunciación',
    'Mi vida',
    'Tutor IA',
    'Mi progreso',
  ]) {
    await page.getByRole('button', { name: section, exact: true }).click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  await page.getByLabel('Filtrar frases').selectOption('vocabulary')
  await page.screenshot({ path: testInfo.outputPath('dark-mobile.png'), fullPage: false })
  await page.getByRole('button', { name: 'Activar modo claro' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})
