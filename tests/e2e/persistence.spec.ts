import { test, expect } from '@playwright/test'
import { initialState } from '../../src/engine'

test('unreadable saved data is preserved until the user confirms a valid recovery', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('polyglot.state.v1', '{invalid'))
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('No se pudieron leer tus datos')
  await page.getByRole('button', { name: 'Empezar sesión', exact: true }).click()
  expect(await page.evaluate(() => localStorage.getItem('polyglot.state.v1'))).toBe('{invalid')
  await page.locator('input[type=file]').setInputFiles({
    name: 'recovery.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(initialState())),
  })
  await page.getByRole('button', { name: 'Restaurar copia', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.getByRole('button', { name: 'Empezar sesión', exact: true }).click()
  await expect(page.getByText('Frase 1 de 5')).toBeVisible()
})

test('a failed save leaves the card and stored session untouched', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar sesión', exact: true }).click()
  if (await page.getByRole('button', { name: 'Intentar recordarla' }).count())
    await page.getByRole('button', { name: 'Intentar recordarla' }).click()
  await page.getByRole('button', { name: 'Mostrar respuesta' }).click()
  const before = await page.evaluate(() => localStorage.getItem('polyglot.state.v1'))
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Storage full', 'QuotaExceededError')
    }
  })
  await page.getByRole('button', { name: /^Bien/ }).click()
  await expect(page.getByRole('alert')).toContainText('No se pudo guardar')
  await expect(page.getByText('Frase 1 de 5')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('polyglot.state.v1'))).toBe(before)
})
