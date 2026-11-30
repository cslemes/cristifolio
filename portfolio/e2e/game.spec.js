import { test, expect } from '@playwright/test';

const captureDir = '.superpowers/sdd/2026-11-28-portfolio-game/final-captures';
const errorsByPage = new WeakMap();
test.beforeEach(({ page }) => {
  const errors = [];
  errorsByPage.set(page, errors);
  page.on('pageerror', error => errors.push(error.message));
});
test.afterEach(({ page }) => {
  expect(errorsByPage.get(page)).toEqual([]);
});

test('conteúdo profissional independe de explorar', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Projetos', exact: true }).click();
  for (const id of ['rag', 'vision', 'rl', 'carla']) {
    const project = page.locator(`[data-project="${id}"]`);
    await project.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Fechar detalhes' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(project).toBeFocused();
  }
  const pdf = await page.request.get('/curriculo-cristiano-lemes.pdf');
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  const curriculum = page.getByRole('link', { name: 'Currículo' });
  await expect(curriculum).toHaveAttribute('href', '/curriculo-cristiano-lemes.pdf');
  const [download] = await Promise.all([page.waitForEvent('download'), curriculum.click()]);
  expect(download.suggestedFilename()).toBe('curriculo-cristiano-lemes.pdf');
  expect(await download.failure()).toBeNull();
  await page.getByRole('button', { name: 'Contato', exact: true }).click();
  await expect(page.getByRole('link', { name: 'cslemess@gmail.com' })).toHaveAttribute('href', 'mailto:cslemess@gmail.com');
});

test('Projetos e Contato recebem foco ao abrir e fecham com Escape', async ({ page }) => {
  await page.goto('/');
  const projects = page.getByRole('button', { name: 'Projetos', exact: true });
  await projects.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', { name: 'Projetos' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-project="rag"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('region', { name: 'Projetos' })).toBeHidden();
  await expect(projects).toBeFocused();

  const contact = page.getByRole('button', { name: 'Contato', exact: true });
  await contact.focus();
  await page.keyboard.press('Enter');
  const region = page.getByRole('region', { name: 'Contato' });
  await expect(region).toBeFocused();
  await expect(region.getByText('Google Cloud')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(region.getByRole('link', { name: 'cslemess@gmail.com' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(region).toBeHidden();
  await expect(contact).toBeFocused();
});

test('explorar abre a praça e permite voltar pelo menu', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.screenshot({ path: captureDir + '/' + testInfo.project.name + '-entrada.png' });
  await page.getByRole('button', { name: 'Explorar', exact: true }).click();
  await expect(page.locator('[data-mode="exploring"]')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await page.screenshot({ path: captureDir + '/' + testInfo.project.name + '-praca.png' });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Voltar à praça' }).click();
  await expect(page.locator('[data-mode="exploring"]')).toBeVisible();
});

async function startExploring(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explorar', exact: true }).click();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'exploring');
  await expect(page.locator('canvas')).toBeVisible();
}

async function returnToPlaza(page) {
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('button', { name: 'Voltar à praça' }).click();
  await expect(page.locator('#nearby')).toBeHidden();
}

for (const name of ['Projetos', 'Contato']) {
  test(`Menu substitui ${name} e permite continuar explorando`, async ({ page }, testInfo) => {
    await startExploring(page);
    const activate = button => testInfo.project.use.hasTouch ? button.tap() : button.click();
    const toggle = page.getByRole('button', { name, exact: true });
    const region = page.getByRole('region', { name });
    const menu = page.getByRole('button', { name: 'Menu', exact: true });
    const dialog = page.getByRole('dialog', { name: 'Menu' });
    const resume = dialog.getByRole('button', { name: 'Continuar explorando' });
    const hud = page.locator('#hud');

    await activate(toggle);
    await expect(region).toBeFocused();
    await expect(hud).toBeHidden();
    await activate(menu);
    await expect(dialog).toBeVisible();
    await expect(resume).toBeFocused();
    await expect(hud).toBeHidden();

    await activate(resume);
    await expect(dialog).toBeHidden();
    await expect(region).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeFocused();
    await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'exploring');
    await expect(hud).toBeVisible();
  });
}

test('teclado alcança os quatro laboratórios e restaura o foco', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chrome', 'Fluxo de movimentação por teclado');
  await startExploring(page);
  const labs = [
    { x: 'a', z: 'w', forward: true, title: 'Conhecimento conectado' },
    { x: 'd', z: 'w', forward: true, title: 'Além do que se vê' },
    { x: 'a', z: 's', forward: false, title: 'Aprender a decidir' },
    { x: 'd', z: 's', forward: false, title: 'Percepção em movimento' },
  ];
  const nearby = page.locator('#nearby');

  for (const { x, z, forward, title } of labs) {
    await page.keyboard.down(z);
    await page.waitForTimeout(forward ? 1500 : 675);
    if (!forward) await page.keyboard.up(z);
    await page.keyboard.down(x);
    try {
      await expect(nearby).toHaveText(`Abrir projeto · ${title}`, { timeout: 9000 });
    } finally {
      await page.keyboard.up(x);
      if (forward) await page.keyboard.up(z);
    }
    await page.keyboard.press('e');
    const dialog = page.getByRole('dialog', { name: title });
    await expect(dialog).toBeVisible();
    if (!forward && x === 'd') {
      await page.screenshot({ path: captureDir + '/' + testInfo.project.name + '-laboratorio.png' });
    }
    await page.keyboard.down('ArrowUp');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(nearby).toBeFocused();
    await expect(nearby).toHaveText(`Abrir projeto · ${title}`);
    await page.keyboard.up('ArrowUp');
    await returnToPlaza(page);
  }
});

test('joystick e ação de laboratório aceitam dois dedos simultâneos', async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-chromium', 'Fluxo com tela de toque');
  await startExploring(page);
  const joystick = await page.locator('#joystick').boundingBox();
  expect(joystick).toBeTruthy();
  const x = joystick.x + joystick.width / 2;
  const y = joystick.y + joystick.height / 2;
  const thumb = { x: x + 42, y: y + 13, id: 1 };
  const cdp = await context.newCDPSession(page);
  const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  await touch('touchStart', [{ x, y, id: 1 }]);
  await touch('touchMove', [thumb]);
  const nearby = page.getByRole('button', { name: 'Abrir projeto · Percepção em movimento' });
  await expect(nearby).toBeVisible({ timeout: 9000 });
  const button = await nearby.boundingBox();
  const action = { x: button.x + button.width / 2, y: button.y + button.height / 2, id: 2 };
  await touch('touchStart', [thumb, action]);
  await touch('touchEnd', [action]);
  const dialog = page.getByRole('dialog', { name: 'Percepção em movimento' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('#joystick')).toHaveCSS('--stick-x', '0px');
  await page.screenshot({ path: captureDir + '/' + testInfo.project.name + '-laboratorio.png' });
  await touch('touchEnd', [thumb]);
  await dialog.getByRole('button', { name: 'Fechar detalhes' }).tap();
  await expect(nearby).toBeFocused();
  await returnToPlaza(page);
});

test('ajuste de movimento e acesso direto no menu preservam os modos', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startExploring(page);
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await menu.click();
  const dialog = page.getByRole('dialog', { name: 'Menu' });
  const motion = dialog.getByRole('checkbox', { name: 'Reduzir movimento' });
  await expect(motion).toBeChecked();
  await motion.uncheck();
  await dialog.getByRole('button', { name: 'Projetos', exact: true }).click();
  const region = page.getByRole('region', { name: 'Projetos' });
  await expect(region).toBeFocused();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'menu');
  const project = region.locator('[data-project="rag"]');
  await project.click();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'project');
  await page.keyboard.press('Escape');
  await expect(project).toBeFocused();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'menu');
  await page.keyboard.press('Escape');
  await expect(region).toBeHidden();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'exploring');
  await menu.click();
  await expect(motion).not.toBeChecked();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'exploring');
});


test('carregar a praça preserva o projeto aberto enquanto aguarda', async ({ page }) => {
  const requested = Promise.withResolvers();
  const release = Promise.withResolvers();
  await page.route(url => url.pathname === '/src/game/runtime.js', async route => {
    requested.resolve();
    await release.promise;
    await route.continue();
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Explorar', exact: true }).click();
  const portfolio = page.locator('#portfolio');
  const project = page.locator('[data-project="rag"]');
  const dialog = page.getByRole('dialog', { name: 'Conhecimento conectado' });
  try {
    await requested.promise;
    await page.getByRole('button', { name: 'Projetos', exact: true }).click();
    await project.click();
    await expect(dialog).toBeVisible();
    await expect(portfolio).not.toHaveAttribute('data-game-active', '');
  } finally {
    release.resolve();
  }

  await expect(portfolio).toHaveAttribute('data-game-active', '');
  await expect(portfolio).toHaveAttribute('data-mode', 'project');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Fechar detalhes' })).toBeFocused();
  await expect(page.locator('#hud')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(project).toBeFocused();
  await expect(portfolio).toHaveAttribute('data-mode', 'menu');
  await page.keyboard.press('Escape');
  await expect(portfolio).toHaveAttribute('data-mode', 'exploring');
});


test('falha ao carregar a praça preserva o projeto e oferece nova tentativa', async ({ page }) => {
  const requested = Promise.withResolvers();
  const release = Promise.withResolvers();
  await page.route(url => url.pathname === '/src/game/runtime.js', async route => {
    requested.resolve();
    await release.promise;
    await route.abort('failed');
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Explorar', exact: true }).click();
  const project = page.locator('[data-project="rag"]');
  const dialog = page.getByRole('dialog', { name: 'Conhecimento conectado' });
  try {
    await requested.promise;
    await page.getByRole('button', { name: 'Projetos', exact: true }).click();
    await project.click();
  } finally {
    release.resolve();
  }
  await expect(page.locator('#failure')).toContainText('Não foi possível iniciar a praça 3D');
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'project');
  await expect(page.locator('#portfolio')).not.toHaveAttribute('data-game-active', '');
  await expect(dialog.getByRole('button', { name: 'Fechar detalhes' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(project).toBeFocused();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'entry');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Tentar novamente' })).toBeEnabled();
});

test('menu devolve o foco e reiniciar WebGL limpa a ação de proximidade', async ({ page }) => {
  await startExploring(page);
  const curriculum = page.getByRole('link', { name: 'Currículo', exact: true });
  await curriculum.focus();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(curriculum).toBeFocused();

  await page.keyboard.down('s');
  await page.waitForTimeout(675);
  await page.keyboard.up('s');
  await page.keyboard.down('d');
  const nearby = page.getByRole('button', { name: 'Abrir projeto · Percepção em movimento' });
  try {
    await expect(nearby).toBeVisible({ timeout: 9000 });
  } finally {
    await page.keyboard.up('d');
  }
  await nearby.focus();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(nearby).toBeFocused();

  await page.locator('canvas').evaluate(canvas => {
    canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
  });
  const retry = page.getByRole('button', { name: 'Tentar novamente' });
  await retry.click();
  await expect(page.locator('#portfolio')).toHaveAttribute('data-mode', 'exploring');
  await expect(page.locator('#nearby')).toBeHidden();
});

async function approachPizza(page) {
  await page.keyboard.down('a');
  await page.keyboard.down('w');
  const nearby = page.getByRole('button', { name: 'Escanear Pizza' });
  try {
    await expect(nearby).toBeVisible({ timeout: 9000 });
  } finally {
    await page.keyboard.up('a');
    await page.keyboard.up('w');
  }
  return nearby;
}

test('scanner registra a pizza uma vez e restaura o progresso na entrada', async ({ page }, testInfo) => {
  await startExploring(page);
  const nearby = await approachPizza(page);
  const result = page.getByRole('dialog', { name: 'Pizza' });
  for (let scan = 0; scan < 2; scan++) {
    if (testInfo.project.name === 'mobile-chromium') await nearby.tap();
    else await page.keyboard.press('e');
    if (scan === 0) {
      await expect(page.locator('.site-header')).toHaveAttribute('inert', '');
      await page.keyboard.press('e');
    }
    await expect(result.getByText('Alimento', { exact: true })).toBeVisible();
    await expect(result.getByText('Simulação educativa — sem inferência de IA', { exact: true })).toBeVisible();
    if (scan === 0) await page.screenshot({ path: `${captureDir}/${testInfo.project.name}-scan.png` });
    await result.getByRole('button', { name: 'Fechar detalhes' }).click();
    await expect(nearby).toBeFocused();
    await expect(page.locator('[data-discovered="1"]')).toBeVisible();
  }
  await page.reload();
  await expect(page.locator('[data-mode="entry"]')).toBeVisible();
  await expect(page.locator('[data-discovered="1"]')).toBeVisible();
});

test('progresso válido reaparece sem WebGL e reinício exige confirmação', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.setItem('crisfolio.scans.v1', JSON.stringify(['pizza', 'plant', 'vehicle', 'antenna', 'crate']));
    localStorage.setItem('other', 'keep');
  });
  await page.reload();
  await expect(page.locator('[data-discovered="5"]')).toBeVisible();
  await expect(page.getByText('Explorador da visão', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Explorar', exact: true }).click();
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const reset = page.getByRole('button', { name: 'Reiniciar descobertas' });
  await reset.click();
  const confirmation = page.getByRole('dialog', { name: 'Reiniciar descobertas?' });
  await confirmation.getByRole('button', { name: 'Cancelar' }).click();
  await expect(reset).toBeFocused();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('crisfolio.scans.v1')).length)).toBe(5);
  await reset.click();
  await confirmation.getByRole('button', { name: 'Apagar descobertas' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-discovered="0"]')).toBeVisible();
  await expect(page.getByText('Explorador da visão', { exact: true })).toBeHidden();
  expect(await page.evaluate(() => [localStorage.getItem('crisfolio.scans.v1'), localStorage.getItem('other')])).toEqual([null, 'keep']);
});

test('os cinco objetos da praça liberam o selo com movimento reduzido', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chrome', 'Roteiro dos cinco objetos por teclado');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startExploring(page);
  const objects = [
    { label: 'Pizza', category: 'Alimento', keys: ['w', 'a'] },
    { label: 'Planta', category: 'Vegetação', keys: ['w', 'd'] },
    { label: 'Veículo', category: 'Transporte', keys: ['w', 'd'], headStart: true },
    { label: 'Antena', category: 'Telecomunicações', keys: ['w', 'a'], headStart: true },
    { label: 'Caixa', category: 'Embalagem', keys: ['w'] },
  ];

  for (const [index, { label, category, keys, headStart }] of objects.entries()) {
    const nearby = page.getByRole('button', { name: `Escanear ${label}` });
    await page.keyboard.down(keys[0]);
    if (headStart) await page.waitForTimeout(1300);
    if (keys[1]) await page.keyboard.down(keys[1]);
    try {
      await expect(nearby).toBeVisible({ timeout: 9000 });
    } finally {
      for (const key of keys) await page.keyboard.up(key);
    }
    await page.keyboard.press('e');
    const dialog = page.getByRole('dialog', { name: label });
    await expect(dialog.getByText(category, { exact: true })).toBeVisible();
    await expect(page.locator('#scan-effect')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator(`[data-discovered="${index + 1}"]`)).toBeVisible();
    if (index < objects.length - 1) await returnToPlaza(page);
  }
  await expect(page.getByText('Explorador da visão', { exact: true })).toBeVisible();
});

test('perda do WebGL durante o scanner cancela a descoberta', async ({ page }) => {
  await startExploring(page);
  await approachPizza(page);
  await page.keyboard.press('e');
  await expect(page.locator('#scan-effect')).toBeVisible();
  await page.locator('canvas').evaluate(canvas => {
    canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
  });
  await expect(page.getByRole('button', { name: 'Tentar novamente' })).toBeFocused();
  await expect(page.locator('#scan-effect')).toBeHidden();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.waitForTimeout(700);
  await expect(page.locator('[data-discovered="0"]')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('crisfolio.scans.v1'))).toBeNull();
});

test('som é opcional, sincroniza HUD e menu e tolera bloqueio', async ({ page }) => {
  await page.addInitScript(() => {
    window.audioAttempts = 0;
    window.AudioContext = class {
      constructor() {
        window.audioAttempts++;
        throw new Error('Áudio indisponível');
      }
    };
  });
  await startExploring(page);
  const hudSound = page.locator('#hud').getByRole('button', { name: 'Som' });
  await expect(hudSound).toHaveAttribute('aria-pressed', 'false');
  expect(await page.evaluate(() => window.audioAttempts)).toBe(0);
  await hudSound.click();
  expect(await page.evaluate(() => window.audioAttempts)).toBe(1);
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Menu' });
  const menuSound = dialog.getByRole('button', { name: 'Som' });
  await expect(menuSound).toHaveAttribute('aria-pressed', 'true');
  await menuSound.click();
  await dialog.getByRole('button', { name: 'Continuar explorando' }).click();
  await expect(hudSound).toHaveAttribute('aria-pressed', 'false');
});

test('sem WebGL, acesso direto e nova tentativa recebem foco', async ({ page }) => {
  const consoleErrors = [];
  page.on('console', message => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    window.blockWebGL = true;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return window.blockWebGL && type.startsWith('webgl') ? null : original.call(this, type, ...args);
    };
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Explorar', exact: true }).press('Enter');
  const retry = page.getByRole('button', { name: 'Tentar novamente' });
  await expect(retry).toBeFocused();
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(consoleErrors).toEqual([]);
  await page.getByRole('button', { name: 'Projetos', exact: true }).press('Enter');
  const project = page.locator('[data-project="rag"]');
  await project.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(project).toBeFocused();
  await page.keyboard.press('Escape');
  await page.evaluate(() => { window.blockWebGL = false; });
  await retry.press('Enter');
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
});

test('bloqueio do getter de armazenamento mantém descobertas e reset em memória', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Armazenamento indisponível', 'SecurityError'); },
    });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await startExploring(page);
  await approachPizza(page);
  await page.keyboard.press('e');
  await expect(page.getByRole('dialog', { name: 'Pizza' })).toBeVisible();
  await expect(page.locator('#scan-effect')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-discovered="1"]')).toBeVisible();
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('button', { name: 'Reiniciar descobertas' }).click();
  await page.getByRole('button', { name: 'Apagar descobertas' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-discovered="0"]')).toBeVisible();
});

test.describe('Tela de alta densidade', () => {
  test.use({ deviceScaleFactor: 2 });

  test('HUD e painéis cabem no retrato e na paisagem móvel', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-chromium', 'Viewport e ponteiro de toque');
    await startExploring(page);
    for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
      await page.setViewportSize(viewport);
      await expect(page.locator('#world canvas')).toHaveCSS('width', viewport.width + 'px');
      await expect(page.locator('#world canvas')).toHaveCSS('height', viewport.height + 'px');
      await expect(page.locator('#world canvas')).toHaveAttribute('width', String(Math.floor(viewport.width * 1.25)));
      await expect(page.locator('#joystick')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.hud-settings')).toBeInViewport({ ratio: 1 });
      await page.getByRole('button', { name: 'Menu', exact: true }).click();
      const menu = page.getByRole('dialog', { name: 'Menu' });
      await expect(menu).toBeInViewport({ ratio: 1 });
      await expect(menu.getByRole('button', { name: 'Reiniciar descobertas' })).toBeVisible();
      if (viewport.width > viewport.height) {
        expect(await menu.evaluate(panel => panel.scrollHeight > panel.clientHeight)).toBe(true);
        await menu.getByRole('button', { name: 'Reiniciar descobertas' }).scrollIntoViewIfNeeded();
        await expect(menu.getByRole('button', { name: 'Reiniciar descobertas' })).toBeInViewport({ ratio: 1 });
      }
      await page.keyboard.press('Escape');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    }
  });
});

test('Projetos e Contato são centralizados entre os recortes em paisagem', async ({ page }) => {
  const width = 740;
  const safeLeft = 59;
  const safeRight = 0;
  await page.setViewportSize({ width, height: 390 });
  await page.goto('/');
  await page.addStyleTag({ content: ':root { --safe-left: 59px; --safe-right: 0px; }' });

  for (const name of ['Projetos', 'Contato']) {
    const toggle = page.getByRole('button', { name, exact: true });
    const panel = page.getByRole('region', { name, exact: true });
    await toggle.click();
    await expect(panel).toBeVisible();
    const { x, width: panelWidth } = await panel.boundingBox();
    expect.soft(x, name).toBeGreaterThanOrEqual(safeLeft + 16);
    expect.soft(x + panelWidth, name).toBeLessThanOrEqual(width - safeRight - 16);
    expect.soft(x + panelWidth / 2, name).toBeCloseTo((safeLeft + width - safeRight) / 2);
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), name).toBe(width);
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
  }
});
