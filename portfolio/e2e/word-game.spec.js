import { test, expect } from '@playwright/test';

test('o terminal de Palavrinhas dá pistas e permite jogar outra rodada', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explorar', exact: true }).click();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'exploring');
  const nearby = page.getByRole('button', { name: 'Abrir projeto · Jogo de Palavrinhas' });
  await page.keyboard.down('a');
  try { await expect(nearby).toBeVisible({ timeout: 10000 }); } finally { await page.keyboard.up('a'); }
  await nearby.click();
  const panel = page.getByRole('dialog', { name: 'Jogo de Palavrinhas' });
  const guess = panel.getByRole('textbox', { name: 'Seu palpite' });
  const feedback = panel.getByRole('status');
  await guess.fill('garoa');
  await guess.press('Enter');
  await expect(feedback).toContainText('Quase lá');
  await guess.fill('chuva');
  await guess.press('Enter');
  await expect(feedback).toContainText('Acertou');
  await panel.getByRole('button', { name: 'Outra charada' }).click();
  await expect(guess).toBeFocused();
  await expect(panel.locator('#word-clue')).toContainText('copas');
});
