import { test, expect } from '@playwright/test'

test('guided introduction persists and daily settings apply across sessions without affecting reviews', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Ajustar mi ritmo' }).click()
  await page.getByLabel('Frases nuevas al día').fill('1')
  await page.getByRole('button', { name: 'Guardar ritmo' }).click()
  await page.getByRole('button', { name: 'Empezar sesión', exact: true }).click()
  await expect(page.getByText('APRENDER · UNA FRASE NUEVA')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Ich lerne Deutsch.' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mostrar respuesta' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Intentar recordarla' }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Continuar sesión' }).click()
  await expect(page.getByRole('button', { name: 'Mostrar respuesta' })).toBeVisible()
  await page.getByRole('button', { name: 'Mostrar respuesta' }).click()
  await page.getByRole('button', { name: /^Fácil/ }).click()
  await page.getByRole('button', { name: 'Volver a mi espacio' }).click()
  await expect(page.getByText('1 / 1')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Todo al día', exact: true })).toBeDisabled()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Todo al día', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Seleccionar Ruso' }).click()
  await expect(page.getByText('0 / 5')).toBeVisible()
})

test('editing keeps reviews; deleting asks for confirmation and keeps history', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Empezar sesión', exact: true }).click()
  await page.getByRole('button', { name: 'Intentar recordarla' }).click()
  await page.getByRole('button', { name: 'Mostrar respuesta' }).click()
  await page.getByRole('button', { name: /^Bien/ }).click()
  await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem('polyglot.state.v1')!).cards['de-starter-1'],
  )
  await page.getByRole('button', { name: 'Editar Ich lerne Deutsch.', exact: true }).click()
  await page.getByLabel('Frase en Alemán').fill('Ich lerne jeden Tag Deutsch.')
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Ich lerne jeden Tag Deutsch.' })).toBeVisible()
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('polyglot.state.v1')!).cards['de-starter-1'],
    ),
  ).toEqual(saved)
  await page
    .getByRole('button', { name: 'Eliminar Ich lerne jeden Tag Deutsch.', exact: true })
    .click()
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Ich lerne jeden Tag Deutsch.' })).toBeVisible()
  await page
    .getByRole('button', { name: 'Eliminar Ich lerne jeden Tag Deutsch.', exact: true })
    .click()
  await page.getByRole('button', { name: 'Eliminar frase', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Ich lerne jeden Tag Deutsch.' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Mi progreso', exact: true }).click()
  await expect(page.getByText('Ich lerne jeden Tag Deutsch.')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Continuar sesión' }).click()
  await expect(page.getByRole('heading', { name: 'Ich komme aus Costa Rica.' })).toBeVisible()
})
