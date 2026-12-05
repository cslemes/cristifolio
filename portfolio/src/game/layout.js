import { projects } from '../data/portfolio.js';

export const spawn = { x: 0, z: 6 };
export const guideTarget = { id: 'guide', kind: 'guide', x: 2.4, z: 1.65, radius: 2.7, label: 'Guia da praça' };
export const bounds = { minX: -20, maxX: 20, minZ: -20, maxZ: 20 };

const benches = [
  { id: 'rag', x: -10, z: -10 },
  { id: 'vision', x: 10, z: -10 },
  { id: 'rl', x: -10, z: 10 },
  { id: 'carla', x: 10, z: 10 },
  { id: 'quantum', x: -3, z: -13.5 },
  { id: 'words', x: -16, z: 6.5, approach: 2.35 },
];

export const colliders = benches.map(({ x, z }) => ({
  minX: x - 1.5,
  maxX: x + 1.5,
  minZ: z - 1,
  maxZ: z + 1,
}));

export const scanObjects = [
  {
    id: 'pizza', label: 'Pizza', category: 'Alimento', x: -4, z: 3,
    explanation: 'Formato circular e ingredientes visíveis podem ajudar a distinguir uma pizza em uma imagem.',
  },
  {
    id: 'plant', label: 'Planta', category: 'Vegetação', x: 4, z: 3,
    explanation: 'Folhas e caules fornecem pistas visuais. Uma descrição da categoria pode ajudar um modelo de visão-linguagem a associá-las ao conceito de planta.',
  },
  {
    id: 'vehicle', label: 'Veículo', category: 'Transporte', x: 6, z: -3,
    explanation: 'Rodas e carroceria ajudam a reconhecer um veículo, mesmo quando o ângulo de observação muda.',
  },
  {
    id: 'antenna', label: 'Antena', category: 'Telecomunicações', x: -6, z: -3,
    explanation: 'A silhueta e o contexto ajudam a distinguir uma antena de outras estruturas altas ao comparar a imagem com descrições.',
  },
  {
    id: 'crate', label: 'Caixa', category: 'Embalagem', x: 0, z: -7,
    explanation: 'Faces planas e bordas retas sugerem uma caixa. Textura e contexto ajudam a diferenciá-la de outros objetos com a mesma forma.',
  },
];

export const targets = [
  guideTarget,
  ...benches.map(({ id, x, z, approach = 2 }) => {
    const inwardScale = 1 - approach / Math.hypot(x, z);
    return {
      id,
      kind: 'project',
      x: x * inwardScale,
      z: z * inwardScale,
      radius: 2.5,
      label: projects[id].title,
      contentId: id,
    };
  }),
  ...scanObjects.map(({ id, label, x, z }) => ({
    id,
    kind: 'scan',
    x,
    z,
    radius: 2.5,
    label,
    contentId: id,
  })),
];
