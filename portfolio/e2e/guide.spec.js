import { test, expect } from '@playwright/test';

test('o guia recomenda um projeto, marca o destino e devolve o controle', async ({ page }) => {
  await page.route('**/api/guide', route => route.fulfill({ status: 503 }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Explorar', exact: true }).click();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'exploring');
  const nearby = page.getByRole('button', { name: 'Conversar · Guia da praça' });
  await page.keyboard.down('w');
  try { await expect(nearby).toBeVisible(); } finally { await page.keyboard.up('w'); }
  await nearby.click();
  const guide = page.getByRole('dialog', { name: 'Guia da praça' });
  await expect(guide).toBeVisible();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'guide');
  await guide.getByLabel('Sua pergunta').fill('Quero ver um projeto de visão computacional');
  await guide.getByRole('button', { name: 'Enviar' }).click();
  await expect(guide.getByRole('log')).toContainText('Pizza-or-NotPizza');
  await guide.getByRole('button', { name: 'Marcar no mapa · Além do que se vê' }).click();
  await expect(guide).toBeHidden();
  await expect(nearby).toBeFocused();
  const destination = page.getByRole('button', { name: 'Remover marcação de Além do que se vê' });
  await expect(destination).toBeVisible();
  await destination.click();
  await expect(destination).toBeHidden();
});
