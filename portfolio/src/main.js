import './ui/style.css';
import { projects, contact } from './data/portfolio.js';
import { createAudio } from './game/audio.js';
import { scanObjects } from './game/layout.js';
import { createProgress } from './game/progress.js';
import { createInterface } from './ui/interface.js';
import { createGuide } from './ui/guide.js';

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const scans = new Map(scanObjects.map(object => [object.id, object]));
const progress = createProgress({
  storage: {
    getItem: key => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
    removeItem: key => window.localStorage.removeItem(key),
  },
  validIds: scans.keys(),
});
const audio = createAudio();
let soundEnabled = false;
let reducedMotion = motionPreference.matches;
let manualMotion = false;
let runtime;
let loading = false;
let disposed = false;
let disclosureOpen = false;
let mode = 'entry';
let scanTimer;
let pendingScan;

function setMode(next) {
  if (mode === 'scanning' && next !== 'scanning') cancelScan();
  mode = next;
  ui.setMode(next, Boolean(runtime));
  runtime?.setMode(next);
}

function restingMode() {
  if (!runtime) return 'entry';
  return disclosureOpen ? 'menu' : 'exploring';
}

function showProject(id) {
  ui.showProject(id);
  setMode('project');
}

function setDestination(id) {
  runtime?.setDestination(id);
  const button = document.querySelector('#guide-destination');
  button.hidden = !id;
  button.dataset.projectId = id || '';
  button.textContent = id ? `Destino · ${projects[id].title} ×` : '';
  button.setAttribute('aria-label', id ? `Remover marcação de ${projects[id].title}` : 'Remover marcação');
}

const guide = createGuide({ onClose(id) {
  if (disposed || mode !== 'guide') return;
  if (id) setDestination(id);
  setMode(restingMode());
  ui.focusNearby();
} });

function handleTarget(target) {
  if (mode !== 'exploring') return;
  ui.focusNearby();
  if (target.kind === 'guide') {
    setMode('guide');
    guide.open();
  } else if (target.kind === 'project') {
    if (document.querySelector('#guide-destination').dataset.projectId === target.contentId) setDestination(null);
    audio.play('interact');
    showProject(target.contentId);
  } else {
    const object = scans.get(target.contentId);
    if (!object) return;
    pendingScan = object;
    audio.play('scan');
    setMode('scanning');
    if (reducedMotion) {
      finishScan();
    } else {
      ui.showScanEffect(object.label);
      scanTimer = setTimeout(finishScan, 600);
    }
  }
}

function cancelScan() {
  clearTimeout(scanTimer);
  pendingScan = undefined;
}

function finishScan() {
  if (!runtime || mode !== 'scanning' || !pendingScan) return;
  const object = pendingScan;
  cancelScan();
  const previousCount = progress.getIds().length;
  progress.discover(object.id);
  const ids = progress.getIds();
  ui.setProgress(ids);
  if (ids.length === scans.size && ids.length > previousCount) audio.play('complete');
  setMode('scan-result');
  ui.showScan(object);
}

function openMenu() {
  if (!runtime || (mode !== 'exploring' && !(mode === 'menu' && disclosureOpen))) return;
  if (disclosureOpen) ui.focusMenuButton();
  ui.showMenu();
  ui.closeDisclosure();
  setMode('menu');
}

function showFailure(message = 'Não foi possível iniciar a praça 3D. Projetos, currículo e contato continuam disponíveis.') {
  cancelScan();
  guide.close();
  setDestination(null);
  runtime?.dispose();
  runtime = undefined;
  const preserveProject = mode === 'project' && disclosureOpen;
  setMode(preserveProject ? 'project' : 'entry');
  ui.setNearby(null);
  ui.showFailure(message, preserveProject);
}

async function explore() {
  if (runtime || loading) return;
  loading = true;
  ui.setLoading(true);
  ui.closeDisclosure();
  try {
    const { startGame } = await import('./game/runtime.js');
    if (disposed) return;
    runtime = startGame({
      container: document.querySelector('#world'),
      joystick: document.querySelector('#joystick'),
      onNearby: ui.setNearby,
      onMode: next => {
        if (next === 'menu') openMenu();
      },
      onFailure: showFailure,
      onInteract: handleTarget,
    });
    runtime.setReducedMotion(reducedMotion);
    setMode(mode === 'project' ? mode : restingMode());
    if (mode === 'exploring') ui.focusMenuButton();
  } catch {
    if (!disposed) showFailure();
  } finally {
    loading = false;
    if (!disposed) ui.setLoading(false);
  }
}

function setReducedMotion(value) {
  reducedMotion = value;
  ui.setReducedMotion(value);
  runtime?.setReducedMotion(value);
  if (value && mode === 'scanning') finishScan();
}

const ui = createInterface({
  projects,
  contact,
  onAction({ type, value }) {
    switch (type) {
      case 'explore':
      case 'retry':
        void explore();
        break;
      case 'open-project':
        audio.play('interact');
        showProject(value);
        break;
      case 'close-panel':
        setMode(restingMode());
        break;
      case 'clear-guide-destination':
        setDestination(null);
        ui.focusMenuButton();
        break;
      case 'disclosure':
        disclosureOpen = value;
        if (!ui.isMenuOpen()) setMode(restingMode());
        break;
      case 'interact':
        runtime?.interact();
        break;
      case 'menu':
        openMenu();
        break;
      case 'resume':
        setMode(restingMode());
        ui.closeMenu();
        break;
      case 'return-to-plaza':
        runtime?.returnToPlaza();
        ui.closeDisclosure();
        setMode(restingMode());
        ui.closeMenu();
        break;
      case 'menu-projects':
      case 'menu-contact':
        ui.closeMenu();
        ui.openDisclosure(type.slice('menu-'.length));
        break;
      case 'reduced-motion':
        manualMotion = true;
        setReducedMotion(value);
        break;
      case 'toggle-sound':
        soundEnabled = !soundEnabled;
        audio.setEnabled(soundEnabled);
        ui.setSound(soundEnabled);
        if (soundEnabled) void audio.unlock();
        break;
      case 'ask-reset':
        ui.showReset();
        break;
      case 'confirm-reset':
        progress.reset();
        ui.setProgress(progress.getIds());
        ui.closeReset();
        break;
      case 'cancel-reset':
        ui.closeReset();
        break;
    }
  },
});

setReducedMotion(reducedMotion);
ui.setProgress(progress.getIds());
motionPreference.addEventListener('change', event => {
  if (!manualMotion) setReducedMotion(event.matches);
});
window.addEventListener('pagehide', event => {
  cancelScan();
  if (event.persisted) {
    if (mode === 'scanning') {
      setMode(restingMode());
      ui.focusNearby();
    }
    return;
  }
  disposed = true;
  guide.close();
  runtime?.dispose();
  audio.dispose();
  ui.dispose();
});


