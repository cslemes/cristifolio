const rounds = [
  { answer: 'chuva', clue: 'Caio do céu e deixo poças nas trilhas da praça.', close: ['garoa', 'tempestade', 'aguaceiro', 'água'], related: ['nuvem', 'vento', 'trovão', 'guarda-chuva', 'céu', 'poça', 'frio'] },
  { answer: 'floresta', clue: 'Tenho muitas copas e faço sombra para quem passa nas minhas trilhas.', close: ['bosque', 'mata', 'selva', 'árvore'], related: ['terra', 'verde', 'parque', 'folha', 'planta', 'trilha', 'tronco'] },
  { answer: 'robô', clue: 'Posso andar, trabalhar e até cuidar de uma ilha. Só não preciso almoçar.', close: ['autômato', 'androide', 'máquina', 'drone'], related: ['computador', 'metal', 'motor', 'sensor', 'tecnologia', 'circuito', 'mecânico'] },
];
const normalize = word => word.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const vocabulary = new Set(rounds.flatMap(({ answer, close, related }) => [answer, ...close, ...related]).map(normalize));

export function setupWordGame(section, options) {
  const form = section.querySelector('form');
  const input = section.querySelector('#word-guess');
  const feedback = section.querySelector('#word-feedback');
  const clue = section.querySelector('#word-clue');
  const submit = form.querySelector('button');
  let index = 0;

  function startRound() {
    clue.textContent = rounds[index].clue;
    feedback.textContent = '';
    input.value = '';
    input.disabled = submit.disabled = false;
  }
  section.querySelector('#word-next').addEventListener('click', () => {
    index = (index + 1) % rounds.length;
    startRound();
    input.focus();
  }, options);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const round = rounds[index];
    const guess = normalize(input.value);
    if (!guess) return;
    const label = input.value.trim();
    if (guess === normalize(round.answer)) {
      feedback.textContent = `Acertou! A palavra era ${round.answer}.`;
      input.disabled = submit.disabled = true;
      section.querySelector('#word-next').focus();
      return;
    }
    let hint = 'Longe da palavra secreta.';
    if (round.close.some(word => normalize(word) === guess)) hint = 'Quase lá! A palavra tem um significado próximo.';
    else if (round.related.some(word => normalize(word) === guess)) hint = 'Morno. A palavra tem relação com a pista.';
    else if (!vocabulary.has(guess)) hint = 'Fora do vocabulário desta rodada. Tente uma palavra comum que combine com a pista.';
    feedback.textContent = `${label} · ${hint}`;
    input.select();
  }, options);
  startRound();
}
