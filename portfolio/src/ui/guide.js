import { guideLimit, guideProjectId, guideTopics, localGuideReply } from '../data/guide.js';
import { projects } from '../data/portfolio.js';

export function createGuide({ onClose }) {
  const dialog = document.querySelector('#guide-dialog');
  const form = dialog.querySelector('#guide-form');
  const input = dialog.querySelector('#guide-question');
  const log = dialog.querySelector('#guide-log');
  const mark = dialog.querySelector('#guide-mark');
  const topics = dialog.querySelector('#guide-topics');
  const submit = form.querySelector('button');
  let request;
  let context = null;
  let suggestion = null;
  let destination = null;
  input.maxLength = guideLimit;

  function append(speaker, text) {
    const row = document.createElement('p');
    row.textContent = `${speaker}: ${text}`;
    log.append(row);
    while (log.children.length > 16) log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
    return row;
  }

  async function ask(value) {
    const message = value.trim();
    if (!dialog.open || request || !message || message.length > guideLimit) return;
    const controller = new AbortController();
    request = controller;
    submit.disabled = true;
    mark.hidden = true;
    input.value = '';
    append('Você', message);
    const waiting = append('Pino', 'Deixe-me consultar minhas fichas…');
    let answer;
    try {
      const response = await fetch('/api/guide', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, previousProject: context }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
      });
      if (response.ok) answer = await response.json();
    } catch {
      // Use the local catalog if the Worker is unavailable.
    } finally {
      waiting.remove();
    }
    if (request !== controller || !dialog.open) return;
    request = undefined;
    submit.disabled = false;
    if (typeof answer?.reply !== 'string' || !answer.reply.trim()) answer = localGuideReply(message, context);
    suggestion = guideProjectId(answer.projectId);
    if (suggestion) context = suggestion;
    append('Pino', answer.reply);
    if (suggestion) mark.textContent = `Marcar no mapa · ${projects[suggestion].title}`;
    mark.hidden = !suggestion;
  }

  for (const [, label] of guideTopics) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => void ask(label));
    topics.append(button);
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    void ask(input.value);
  });
  dialog.querySelector('#close-guide').addEventListener('click', () => dialog.close());
  mark.addEventListener('click', () => {
    destination = suggestion;
    dialog.close();
  });

  function stopRequest() {
    request?.abort();
    request = undefined;
    submit.disabled = false;
  }
  dialog.addEventListener('close', () => {
    stopRequest();
    const selected = destination;
    destination = null;
    onClose(selected);
  });

  return {
    open: () => dialog.showModal(),
    close() {
      stopRequest();
      if (dialog.open) dialog.close();
    },
  };
}
