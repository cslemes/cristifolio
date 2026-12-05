import { projects } from './portfolio.js';

export const guideLimit = 400;
const guideTopics = [
  ['quantum', /\b(quantum|quantico\w*|quantica\w*|qiskit|circuito\w*)\b/],
  ['words', /\b(palavrinha\w*|jogo de palavra\w*|charada\w*|adivinh\w*|embedding\w*|faiss)\b/],
  ['rag', /\b(rag|chatbot|documentacao|conhecimento conectado|ia generativa|qdrant|llm)\b/],
  ['carla', /\b(carla|carro\w*|veiculo\w*|rodovia\w*|autonomo\w*|percepcao em movimento)\b/],
  ['vision', /\b(visao|pizza|clip|siglip|imagem|imagens|alem do que se ve)\b/],
  ['rl', /\b(reforco|clash royale|katacr|rl|aprender a decidir)\b/],
];
const introductions = {
  quantum: 'Este laboratório só dá sinal verde depois de conferir o circuito.',
  words: 'Tenho uma charada guardada para você.',
  rag: 'Meus sensores captaram uma pista boa no laboratório de IA generativa.',
  carla: 'Tem estrada brasileira dentro deste simulador. Até meus sensores ficaram curiosos.',
  vision: 'Pizza na praça e pizza no laboratório. Esta é a que põe os modelos à prova.',
  rl: 'Até robô aprende com as decisões que toma. Este projeto investiga como.',
};

export function guideProjectId(value) {
  return typeof value === 'string' && Object.hasOwn(projects, value) ? value : null;
}

export function localGuideReply(message, previousProject) {
  const query = message.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const match = guideTopics.find(([, pattern]) => pattern.test(query));
  const followUp = /\b(mais|detalhes|tecnologias|stack|esse|este|marcar)\b/.test(query);
  const projectId = match?.[0] ?? (followUp ? guideProjectId(previousProject) : null);
  if (!projectId) {
    return { reply: 'Conheço cada trilha desta ilha. Quer ver circuitos quânticos, jogar Palavrinhas ou descobrir um projeto de IA?', projectId, source: 'catalog' };
  }
  const project = projects[projectId];
  const summary = followUp ? `${project.detail} Tecnologias: ${project.stack.join(', ')}.` : project.description;
  const opening = followUp ? 'Abri a ficha do laboratório para você.' : introductions[projectId];
  return { reply: `${opening} ${project.title}. ${summary}`, projectId, source: 'catalog' };
}
