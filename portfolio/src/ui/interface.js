import { setupWordGame } from './word-game.js';

export function createInterface({ projects, contact, onAction }) {
  const root = document.querySelector('#portfolio');
  const find = selector => root.querySelector(selector);
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const dialog = find('#details');
  const wordGame = find('#word-game');
  setupWordGame(wordGame, options);
  const panels = { projects: find('#projects'), contact: find('#contact') };
  const toggles = [...root.querySelectorAll('[data-panel]')];
  const exploration = find('[data-action="explore"]');
  const nearby = find('#nearby');
  const menu = find('#game-menu');
  const menuButton = find('#open-menu');
  const reset = find('#reset-confirmation');
  const progress = find('#progress');
  const failure = find('#failure');
  const hudSettings = find('.hud-settings');
  const scanEffect = find('#scan-effect');
  const header = find('.site-header');
  const motion = find('#reduced-motion');
  let openPanel = null;
  let trigger;
  let focusRetry = false;

  function setPanel(toggle, open) {
    const panel = panels[toggle.dataset.panel];
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) panel.focus();
  }

  function togglePanel(toggle) {
    openPanel = openPanel === toggle ? null : toggle;
    for (const other of toggles) setPanel(other, other === openPanel);
    if (!openPanel) toggle.focus();
    onAction({ type: 'disclosure', value: Boolean(openPanel) });
  }

  for (const toggle of toggles) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => togglePanel(toggle), options);
  }
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.repeat || !openPanel || dialog.open || menu.open) return;
    event.preventDefault();
    togglePanel(openPanel);
  }, options);
  menu.addEventListener('cancel', event => {
    event.preventDefault();
    onAction({ type: 'resume' });
  }, options);
  motion.addEventListener('change', () => {
    onAction({ type: 'reduced-motion', value: motion.checked });
  }, options);

  for (const link of root.querySelectorAll('[data-contact]')) {
    const key = link.dataset.contact;
    link.href = key === 'email' ? `mailto:${contact.email}` : contact[key];
  }
  find('[data-contact="email"]').textContent = contact.email;
  find('#copy-email').addEventListener('click', async () => {
    const status = find('#copy-status');
    try {
      await navigator.clipboard.writeText(contact.email);
      status.textContent = 'E-mail copiado!';
    } catch {
      status.textContent = `Copie o endereço: ${contact.email}`;
    }
  }, options);

  const list = find('#project-list');
  list.replaceChildren(...Object.entries(projects).map(([id, project]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.project = id;
    const title = document.createElement('strong');
    title.textContent = project.title;
    const category = document.createElement('span');
    category.textContent = project.category;
    button.append(title, category);
    button.addEventListener('click', () => {
      button.focus();
      onAction({ type: 'open-project', value: id });
    }, options);
    return button;
  }));

  exploration.hidden = false;
  for (const button of root.querySelectorAll('[data-action]')) {
    button.addEventListener('click', event => {
      if (button === nearby && event.pointerType === 'touch') return;
      onAction({ type: button.dataset.action });
    }, options);
  }
  nearby.addEventListener('pointerup', event => {
    if (event.pointerType !== 'touch') return;
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    if (nearby.contains(hit)) onAction({ type: 'interact' });
  }, options);
  find('#close-details').addEventListener('click', () => dialog.close(), options);
  dialog.addEventListener('close', () => {
    onAction({ type: 'close-panel' });
    if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
  }, options);

  function openDetails({ title, category, description }, origin = document.activeElement) {
    find('#details-title').textContent = title;
    find('#details-category').textContent = category;
    find('#details-description').textContent = description;
    if (!dialog.open) {
      trigger = origin;
      dialog.showModal();
    }
  }

  return {
    setMode(mode, active = false) {
      root.dataset.mode = mode;
      root.toggleAttribute('data-game-active', active);
      find('#entry').hidden = active;
      if (active) failure.hidden = true;
      find('#hud').hidden = !active || mode !== 'exploring';
      menuButton.hidden = !active;
      header.inert = mode === 'scanning';
      if (mode !== 'scanning') scanEffect.hidden = true;
      if (active && progress.parentElement !== hudSettings) hudSettings.prepend(progress);
      if (!active && progress.nextElementSibling !== failure) failure.before(progress);
    },
    setLoading(loading) {
      exploration.disabled = loading;
      find('#explore-label').textContent = loading ? 'Carregando…' :
        exploration.dataset.action === 'retry' ? 'Tentar novamente' : 'Explorar';
      if (!loading && focusRetry) {
        focusRetry = false;
        exploration.focus();
      }
    },
    closeDisclosure() {
      if (openPanel) togglePanel(openPanel);
    },
    openDisclosure(name) {
      const toggle = toggles.find(item => item.dataset.panel === name);
      if (toggle && toggle !== openPanel) togglePanel(toggle);
    },
    focusMenuButton() {
      menuButton.focus();
    },
    focusNearby() {
      nearby.focus();
    },
    isMenuOpen() {
      return menu.open;
    },
    showMenu() {
      if (!menu.open) menu.showModal();
    },
    closeMenu() {
      if (!menu.open) return;
      menu.close();
      if (document.activeElement === document.body) menuButton.focus();
    },
    setReducedMotion(value) {
      motion.checked = value;
    },
    setSound(value) {
      for (const button of root.querySelectorAll('[data-action="toggle-sound"]')) {
        button.setAttribute('aria-pressed', String(value));
      }
    },
    setNearby(target) {
      nearby.hidden = !target;
      const prefixes = { scan: 'Escanear ', project: 'Abrir projeto · ', guide: 'Conversar · ' };
      nearby.textContent = target ? `${prefixes[target.kind]}${target.label}` : '';
    },
    setProgress(ids) {
      const count = ids.length;
      progress.dataset.discovered = String(count);
      find('.scan-count').textContent = `${count}/5 descobertas`;
      find('.scan-badge').hidden = count !== 5;
      progress.hidden = false;
    },
    showProject(id) {
      const project = projects[id];
      if (!project) return;
      find('#project-details').hidden = false;
      find('#scan-disclaimer').hidden = true;
      find('#details-exploration').textContent = project.detail;
      wordGame.hidden = id !== 'words';
      const repository = find('#project-repository');
      repository.hidden = !project.repository;
      find('#project-source').hidden = Boolean(project.repository);
      if (project.repository) repository.href = project.repository;
      find('#details-stack').replaceChildren(...project.stack.map(name => {
        const item = document.createElement('li');
        item.textContent = name;
        return item;
      }));
      openDetails(project);
    },
    showScan(object) {
      find('#project-details').hidden = true;
      find('#scan-disclaimer').hidden = false;
      openDetails({
        title: object.label,
        category: object.category,
        description: object.explanation,
      }, nearby);
    },
    showScanEffect(label) {
      scanEffect.hidden = false;
      find('#scan-status').textContent = `Escaneando ${label.toLowerCase()}…`;
      scanEffect.focus();
    },
    showReset() {
      reset.showModal();
    },
    closeReset() {
      reset.close();
      find('#reset-progress').focus();
    },
    showFailure(message, preserveProject) {
      if (reset.open) reset.close();
      if (menu.open) menu.close();
      if (dialog.open && !preserveProject) dialog.close();
      failure.hidden = false;
      failure.textContent = message;
      find('#explore-label').textContent = 'Tentar novamente';
      exploration.dataset.action = 'retry';
      if (!preserveProject) {
        if (exploration.disabled) focusRetry = true;
        else exploration.focus();
      }
    },
    dispose() {
      controller.abort();
      if (reset.open) reset.close();
      if (dialog.open) dialog.close();
      if (menu.open) menu.close();
    },
  };
}




