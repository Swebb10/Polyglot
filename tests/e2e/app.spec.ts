import { test, expect } from '@playwright/test'
test('study survives reload and a reopened tab, and completes with scheduled reviews', async ({
  page,
  context,
}) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Tu espacio para aprender' })).toBeVisible()
  await page.getByRole('button', { name: 'Empezar sesión', exact: true }).click()
  await page.getByRole('button', { name: 'Intentar recordarla' }).click()
  await page.getByLabel('Intenta recordarlo').fill('Ich lerne Deutsch.')
  if (await page.getByRole('button', { name: 'Intentar recordarla' }).count())
    await page.getByRole('button', { name: 'Intentar recordarla' }).click()
  await page.getByRole('button', { name: 'Mostrar respuesta' }).click()
  await expect(page.getByRole('heading', { name: 'Ich lerne Deutsch.' })).toBeVisible()
  await page.getByRole('button', { name: /^Bien/ }).click()
  await expect(page.getByText('Frase 2 de 5')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Continuar sesión' }).click()
  await expect(page.getByText('Frase 2 de 5')).toBeVisible()
  const reopened = await context.newPage()
  await reopened.goto('/')
  await page.close()
  await reopened.getByRole('button', { name: 'Continuar sesión' }).click()
  await expect(reopened.getByText('Frase 2 de 5')).toBeVisible()
  for (let i = 0; i < 4; i++) {
    if (await reopened.getByRole('button', { name: 'Intentar recordarla' }).count())
      await reopened.getByRole('button', { name: 'Intentar recordarla' }).click()
    await reopened.getByRole('button', { name: 'Mostrar respuesta' }).click()
    await reopened.getByRole('button', { name: /^Fácil/ }).click()
  }
  await expect(reopened.getByText('SESIÓN COMPLETADA')).toBeVisible()
  const saved = await reopened.evaluate(() =>
    JSON.parse(localStorage.getItem('polyglot.state.v1')!),
  )
  expect(saved.logs).toHaveLength(5)
  expect(saved.session.index).toBe(5)
  expect(Object.keys(saved.cards)).toHaveLength(5)
  expect(errors).toEqual([])
})
test('personal phrases persist, search works, duplicates are blocked and languages stay separate', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Añadir frase' }).click()
  await page.getByLabel('Frase en Alemán').fill('Ich lese jeden Tag.')
  await page.getByLabel('Traducción al español').fill('Leo todos los días.')
  await page.getByLabel('Contexto').fill('Un hábito de lectura')
  await page.getByRole('button', { name: 'Guardar frase' }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  await page.getByLabel('Buscar frases').fill('Ich lese')
  await expect(page.getByRole('heading', { name: 'Ich lese jeden Tag.' })).toBeVisible()
  await page.getByRole('button', { name: 'Añadir frase' }).click()
  await page.getByLabel('Frase en Alemán').fill('Ich lese jeden Tag.')
  await page.getByLabel('Traducción al español').fill('Leo cada día.')
  await page.getByRole('button', { name: 'Guardar frase' }).click()
  await expect(page.getByText('Esta frase ya está en tu biblioteca.')).toBeVisible()
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await page.getByRole('button', { name: 'Seleccionar Ruso' }).click()
  await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Ich lese jeden Tag.' })).toHaveCount(0)
  await expect(page.getByText('75 entradas · Ruso')).toBeVisible()
  await page.getByRole('button', { name: 'Añadir frase', exact: true }).click()
  await page.getByLabel('Frase en Ruso').fill('Я учу русский язык.')
  await page.getByLabel('Traducción al español').fill('Estoy aprendiendo ruso.')
  await page.getByRole('button', { name: 'Guardar frase' }).click()
  await page.getByRole('button', { name: 'Hoy', exact: true }).click()
  await page.getByRole('button', { name: 'Empezar sesión', exact: true }).click()
  await expect(page.getByText('Frase 1 de 5')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Привет!' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Seleccionar Alemán' })).toBeDisabled()
  await page.getByRole('button', { name: 'Cerrar sesión de estudio' }).click()
  await page.getByRole('button', { name: 'Seleccionar Alemán' }).click()
  await page.getByRole('button', { name: 'Biblioteca', exact: true }).click()
  await expect(page.getByText('96 entradas · Alemán')).toBeVisible()
})
test('invalid backup preserves data and a valid backup restores after confirmation', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('input[type=file]').setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":999}'),
  })
  await expect(page.getByRole('status')).toContainText('La copia no es válida')
  await page.getByRole('button', { name: 'Empezar sesión', exact: true }).click()
  if (await page.getByRole('button', { name: 'Intentar recordarla' }).count())
    await page.getByRole('button', { name: 'Intentar recordarla' }).click()
  await page.getByRole('button', { name: 'Mostrar respuesta' }).click()
  await page.getByRole('button', { name: /^Bien/ }).click()
  const backup = await page.evaluate(() => localStorage.getItem('polyglot.state.v1')!)
  await page.getByRole('button', { name: 'Cerrar sesión de estudio' }).click()
  await page.locator('input[type=file]').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backup),
  })
  await expect(page.getByRole('dialog')).toContainText('605 frases y 1 respuestas')
  await page.getByRole('button', { name: 'Restaurar copia', exact: true }).click()
  await page.getByRole('button', { name: 'Continuar sesión' }).click()
  await expect(page.getByText('Frase 2 de 5')).toBeVisible()
})
test('mobile layout has no horizontal overflow and supports the full study flow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Empezar sesión', exact: true }).click()
  if (await page.getByRole('button', { name: 'Intentar recordarla' }).count())
    await page.getByRole('button', { name: 'Intentar recordarla' }).click()
  await page.getByRole('button', { name: 'Mostrar respuesta' }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: /^Otra vez/ }).click()
  await expect(page.getByText('Frase 2 de 5')).toBeVisible()
})
