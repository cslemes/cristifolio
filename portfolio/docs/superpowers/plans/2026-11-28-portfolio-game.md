# Crisfolio Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Construir um portfólio explorável com robô, praça futurista, quatro laboratórios e scanner simulado, acessível em computador e celular.

**Architecture:** Aplicação estática Vite com mundo Three.js e interface HTML acessível. Regras de movimento, alvos e progresso são independentes da renderização; um controlador coordena entrada, estados, câmera e painéis. Os dados profissionais continuam disponíveis mesmo quando WebGL falhar.

**Tech Stack:** JavaScript ES modules, Three.js já instalado, Vite já instalado, Node.js `node:test`, Playwright já instalado, Web Audio e localStorage opcionais. Não adicionar framework, motor de física ou backend.

**Spec:** `docs/superpowers/specs/2026-11-28-portfolio-game-design.md` (ler integralmente antes de executar).

## Global Constraints

- Personagem: pequeno robô expressivo, sem customização nesta versão.
- Ambiente: praça central compacta com quatro laboratórios abertos.
- Direção visual: cidade futurista low-poly, noturna, com neon ciano e violeta.
- Navegação: exploração livre, sem sequência obrigatória ou missões que bloqueiem conteúdo.
- Câmera: elevada, acompanhando o robô; sem exigir controle manual de rotação.
- Plataformas: computador com teclado e celular com controles de toque.
- Scanner: simulação declarada, sem modelo de IA, backend ou chamadas pagas.
- Áudio: efeitos discretos de interação e scanner, com controle de som; sem música.
- Progresso: persistência local das descobertas, com opção de reiniciar.
- Não haverá cronômetro, penalidades, combate, autenticação, ranking, multiplayer ou conteúdo profissional bloqueado por progresso.
- Viewport móvel de referência: 390 × 844. Meta de 30 FPS requer aparelho real para comprovação.
- Escopo local: não publicar nem criar repositório remoto nesta implementação.

## Contexto e estrutura

Todos os caminhos abaixo são relativos a `D:/Projects/crisfolio/portfolio`. Executar comandos nessa pasta. O diretório não tem Git: não executar commits ou criar worktree agora. Se um repositório for disponibilizado durante a execução, cada tarefa concluída pode virar um commit local com os arquivos explicitamente listados, sem push.

A versão atual tem conteúdo em `index.html` e `src/main.js`, cena isolada em `src/scene.js`, CSS em `src/style.css` e `src/visuals.css` e teste antigo em `verify.mjs`. O currículo em `public/curriculo-cristiano-lemes.pdf` deve permanecer disponível. A nova aplicação substitui a navegação principal, preservando dados e links.

| Arquivo | Responsabilidade |
| --- | --- |
| `src/data/portfolio.js` | Dados profissionais e contatos extraídos dos arquivos atuais. |
| `src/game/layout.js` | Coordenadas, limites, colisores e cinco objetos escaneáveis. |
| `src/game/movement.js` | Movimento normalizado e colisões no plano XZ. |
| `src/game/input.js` | Teclado e joystick, bloqueio e limpeza de entradas. |
| `src/game/world.js` | Geometria da praça, laboratórios, objetos e decorações. |
| `src/game/robot.js` | Modelo e animação do personagem. |
| `src/game/camera.js` | Acompanhamento elevado e enquadramento responsivo. |
| `src/game/interactions.js` | Seleção determinística do alvo mais próximo. |
| `src/game/progress.js` | Descobertas únicas e armazenamento validado. |
| `src/game/state.js` | Transições e bloqueio de exploração. |
| `src/game/audio.js` | Efeitos locais e controle de som. |
| `src/game/runtime.js` | Renderização, qualidade, ciclo de vida e coordenação. |
| `src/ui/interface.js` | Menu, painéis, foco, controles e scanner. |
| `src/ui/style.css` | Layout de tela cheia, HUD e painéis responsivos. |
| `src/main.js`, `index.html` | Inicialização e conteúdo HTML acessível antes do WebGL. |
| `tests/*.test.js` | Testes de regras usando Node. |
| `e2e/game.spec.js`, `playwright.config.js` | Fluxos reais de navegador. |
| `README.md`, `verify.mjs`, `package.json` | Comandos, documentação e substituição do verificador antigo. |

## Contratos compartilhados

```js
// Tipos documentais: objetos JavaScript simples, sem compilador TypeScript.
// Position = { x: number, z: number }
// Box = { minX: number, maxX: number, minZ: number, maxZ: number }
// Target = { id: string, kind: 'project'|'scan', x: number, z: number,
//            radius: number, label: string, contentId: string }
// ScanObject = { id: string, label: string, category: string, explanation: string,
//                x: number, z: number }
// Mode = 'entry'|'exploring'|'project'|'scanning'|'scan-result'|'menu'
```

IDs dos projetos permanecem `rag`, `vision`, `rl`, `carla`. IDs do scanner: `pizza`, `plant`, `vehicle`, `antenna`, `crate`. UI usa `data-mode` no elemento raiz e `data-discovered` no contador como estado observável, sem expor controle de posição em produção.

### Tarefa 1: Conteúdo acessível independente da cena

**Arquivos:** criar `src/data/portfolio.js`, `src/ui/interface.js`, `src/ui/style.css`, `playwright.config.js`, `e2e/game.spec.js`; modificar `index.html`, `src/main.js`, `package.json`.

**Interfaces:** `portfolio.js` exporta `projects` (objeto indexado pelos IDs atuais), `contact` (email, GitHub, LinkedIn, PDF). `createInterface({ projects, contact, onAction })` retorna `{ setMode(mode), setNearby(target), setProgress(ids), showProject(id), showScan(object), showFailure(message), dispose() }`. `onAction(action)` recebe `{ type, value? }`. A primeira tarefa trata ações de conteúdo; ações de exploração serão conectadas na tarefa 4.

- [x] Adicionar teste de acesso aos quatro projetos antes de iniciar o mundo:

```js
import { test, expect } from '@playwright/test';
test('conteúdo profissional independe de explorar', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Projetos', exact: true }).click();
  for (const id of ['rag', 'vision', 'rl', 'carla']) {
    await page.locator(`[data-project="${id}"]`).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
  }
  const pdf = await page.request.get('/curriculo-cristiano-lemes.pdf');
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
});
```

- [x] Configurar Playwright com `baseURL: 'http://127.0.0.1:5173'`, projeto desktop Chrome e projeto mobile Chromium com `viewport: {width:390,height:844}`, `isMobile:true`, `hasTouch:true`; `webServer` usa `npm run dev -- --port 5173 --strictPort`, URL correspondente e `reuseExistingServer: !process.env.CI`. Adicionar scripts:

```json
{ "test:unit": "node --test tests/*.test.js", "test:e2e": "playwright test" }
```

- [x] Executar `npm run test:e2e -- --grep "conteúdo profissional"`; confirmar falha por ausência da nova navegação.
- [x] Extrair textos atuais sem alterar fatos e criar tela de entrada, menu de projetos, contato, currículo e diálogos. Usar `textContent`, `<button>`, `<dialog>` com fechamento por Escape e restauração de foco. Manter menu de projetos como região HTML, sem empilhar diálogos modais.

```js
const trigger = document.activeElement;
dialog.showModal();
dialog.addEventListener('close', () => {
  if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
}, { once: true });
```

- [x] Aplicar identidade ciano/violeta, botões com pelo menos 44px de área de toque, painéis com `max-height: calc(100dvh - 32px)` e `overflow-y:auto`. Manter fallback visível antes de importar Three.js.
- [x] Executar o teste da tarefa e `npm run build`; revisar textos, foco e PDF. Entregável: portfólio consultável com nova interface mesmo antes de adicionar exploração.

### Tarefa 2: Movimento, alvos e progresso testáveis

**Arquivos:** criar `src/game/layout.js`, `movement.js`, `interactions.js`, `progress.js`, `state.js`; criar `tests/movement.test.js`, `interactions.test.js`, `progress.test.js`, `state.test.js`.

**Interfaces:** `stepPosition(position, axis, dt, {speed,radius,bounds,colliders}) → Position`; `nearestTarget(position, targets) → Target|null`; `createProgress({storage,validIds}) → {getIds(),discover(id),reset()}`; `createState() → {getMode(),setMode(mode),canMove()}`. `layout.js` exporta `spawn`, `bounds`, `colliders`, `targets`, `scanObjects`.

- [x] Fixar layout inicial coerente, ajustável apenas se testes visuais mostrarem necessidade: limites X/Z entre -20 e 20, spawn `(0,6)`, bancadas em `(-10,-10)`, `(10,-10)`, `(-10,10)`, `(10,10)`. Pontos de interação ficam dois metros em direção ao centro, fora dos colisores. Raio de interação 2.5; robô de raio 0.4 e velocidade 4 unidades/s. Objetos em pizza `(-4,3)`, planta `(4,3)`, veículo `(6,-3)`, antena `(-6,-3)`, caixa `(0,-7)`. Cada bancada ocupa uma caixa de 3 × 2; limites incluem o raio do robô.
- [x] Escrever testes, começando por estes casos concretos e adicionando bloqueio contra caixas, deslizamento lateral, delta grande e alvo fora de alcance:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { stepPosition } from '../src/game/movement.js';
const config = {speed:4,radius:.4,bounds:{minX:-20,maxX:20,minZ:-20,maxZ:20},colliders:[]};
test('diagonal não aumenta velocidade', () => {
  const p = stepPosition({x:0,z:0},{x:1,z:1},.05,config);
  assert.ok(Math.abs(Math.hypot(p.x,p.z)-.2)<1e-8);
});
```

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgress } from '../src/game/progress.js';
test('descobertas são únicas e sobrevivem a falha de armazenamento', () => {
  const storage = {getItem(){throw Error('blocked');},setItem(){throw Error('blocked');},removeItem(){throw Error('blocked');}};
  const p = createProgress({storage,validIds:['pizza','plant']});
  p.discover('pizza'); p.discover('pizza'); p.discover('unknown');
  assert.deepEqual(p.getIds(),['pizza']);
  p.reset(); assert.deepEqual(p.getIds(),[]);
});
```

- [x] Rodar `npm run test:unit`; confirmar falhas por módulos ausentes.
- [x] Implementar movimento por subpassos menores que metade do raio, normalizando somente vetores de comprimento maior que 1, separando resolução X e Z. Limitar `dt` a .05 para evitar saltos após suspensão. Ordenar alvos por distância e, em empate, por ID.

```js
const magnitude = Math.hypot(axis.x, axis.z);
const divisor = Math.max(1, magnitude);
const dx = axis.x / divisor * speed * Math.min(dt, .05);
const dz = axis.z / divisor * speed * Math.min(dt, .05);
// Resolver dx e dz em subpassos contra caixas expandidas pelo raio.
```

- [x] Implementar progresso com chave `crisfolio.scans.v1`, JSON de IDs únicos filtrados pelo conjunto permitido; capturar erros de leitura, parse, escrita e remoção. `reset()` remove apenas essa chave. Estado aceita somente os seis modos documentados e só retorna `canMove() === true` em `exploring`.
- [x] Rodar testes até passar. Cobrir também reload com IDs desconhecidos, JSON corrompido, retorno de cópia dos IDs, reinício preservando outras chaves e seleção do alvo mais próximo. Entregável: regras verificadas sem GPU.

### Tarefa 3: Praça, robô e câmera

**Arquivos:** criar `src/game/world.js`, `robot.js`, `camera.js`; criar `tests/world.test.js`.

**Interfaces:** `createWorld() → {group,targets,colliders,bounds,spawn,dispose()}` consome `layout.js`; `createRobot() → {group,update({position,moving,time,reducedMotion}),dispose()}`; `createFollowCamera(camera) → {resize(aspect),update(position,dt,reducedMotion),snap(position)}`.

- [x] Escrever teste de construção sem renderer:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/game/world.js';
import { nearestTarget } from '../src/game/interactions.js';
test('quatro laboratórios e cinco objetos têm alvos acessíveis', () => {
  const world = createWorld();
  assert.equal(world.targets.filter(t=>t.kind==='project').length,4);
  assert.equal(world.targets.filter(t=>t.kind==='scan').length,5);
  for(const target of world.targets) {
    assert.equal(nearestTarget(target,world.targets)?.id,target.id);
    assert.equal(world.colliders.some(b=>target.x>b.minX-.4 && target.x<b.maxX+.4 && target.z>b.minZ-.4 && target.z<b.maxZ+.4),false);
  }
  world.dispose();
});
```

- [x] Executar `node --test tests/world.test.js`; confirmar falha inicial.
- [x] Construir piso, caminhos, bancadas e edifícios periféricos com materiais compartilhados; diferenciar visualmente núcleo documental, scanner, arena e pista. Exemplo de peça reutilizável:

```js
const geometry = new THREE.BoxGeometry(1,1,1);
function block(parent, material, size, position) {
  const mesh = new THREE.Mesh(geometry,material);
  mesh.scale.set(...size); mesh.position.set(...position);
  parent.add(mesh); return mesh;
}
```

- [x] Construir robô com corpo compacto, cabeça, visor emissivo, dois braços e base/pernas. Movimento atualiza posição e orientação com `Math.atan2(dx,dz)`; animação de membros só quando andando e sem movimento reduzido. Identificar objetos por silhueta, não apenas cores.
- [x] Implementar câmera olhando para `(x,1,z)`, offset inicial `(0,15,18)`, ampliado no retrato; interpolação `1-Math.exp(-8*dt)` no modo normal e acompanhamento sem atraso no reduzido. `snap` aplica enquadramento imediato após retorno à praça.
- [x] Descartar recursos compartilhados uma única vez usando conjuntos de geometrias e materiais. Rodar testes unitários e build. Revisão visual ocorrerá com integração na tarefa 4.

### Tarefa 4: Exploração completa e entrada multimodal

**Arquivos:** criar `src/game/input.js`, `runtime.js`; modificar `src/main.js`, `src/ui/interface.js`, `src/ui/style.css`; criar `tests/input.test.js`; ampliar `e2e/game.spec.js`.

**Interfaces:** `createInput({element,joystick,onInteract,onMenu}) → {readAxis(),setEnabled(boolean),clear(),dispose()}`; `startGame({container,onNearby,onMode,onFailure,onInteract}) → {setMode(mode),returnToPlaza(),setReducedMotion(boolean),dispose()}`. `onInteract(target)` entrega o alvo validado ao controlador da aplicação, não diretamente ao DOM.

- [x] Escrever testes de teclas, cancelamento do toque, perda de foco e bloqueio usando `EventTarget` injetado; testar navegação real com teclado no navegador e manter os testes da tarefa 1.

```js
test('explorar permite abrir menu e voltar à praça',async({page})=>{
  await page.goto('/');
  await page.getByRole('button',{name:'Explorar',exact:true}).click();
  await expect(page.locator('[data-mode="exploring"]')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'Voltar à praça'})).toBeVisible();
  await page.getByRole('button',{name:'Voltar à praça'}).click();
  await expect(page.locator('[data-mode="exploring"]')).toBeVisible();
});
```

- [x] Rodar testes e observar falha antes de integrar o mundo.
- [x] Implementar WASD/setas, ignorando campos de texto e teclas com modificadores. Usar pointer capture para joystick, limitar deslocamento ao raio visual e limpar em `pointerup`, `pointercancel`, `lostpointercapture`, `blur` e aba oculta. Não capturar gestos de rolagem dos painéis. `E` não repete por `event.repeat`.
- [x] Importar runtime dinamicamente após “Explorar”; desabilitar botão durante inicialização e tratar falhas sem esconder conteúdo direto. Integrar ciclo:

```js
if (state.canMove()) {
  position = stepPosition(position,input.readAxis(),dt,{...world,speed:4,radius:.4});
  ui.setNearby(nearestTarget(position,world.targets));
}
robot.update({position,moving:state.canMove() && Math.hypot(input.readAxis().x,input.readAxis().z)>0,time,reducedMotion});
follow.update(position,dt,reducedMotion);
renderer.render(scene,camera);
```

Evitar ler o eixo mais de uma vez por quadro na implementação final. O controlador mantém `state`, `ui`, `position`, `time` e `reducedMotion`; `input`, `world`, `robot`, `follow` e `renderer` são instâncias criadas na inicialização do runtime.
- [x] Bloquear entrada e limpar teclas em toda mudança para menu/painel; ao fechar, restaurar o modo anterior correto (`entry` se a exploração ainda não iniciou). Retorno à praça redefine posição, câmera e entradas.
- [x] Verificar visualmente desktop e celular, deslocamento até os quatro laboratórios e toques simultâneos de joystick/interação. Rodar os testes pertinentes e build.

### Tarefa 5: Scanner, persistência e efeitos

**Arquivos:** criar `src/game/audio.js`; modificar `src/main.js`, `src/ui/interface.js`, `src/ui/style.css`; ampliar `e2e/game.spec.js`.

**Interfaces:** consumir `scanObjects`, `createProgress` e alvos do runtime. `createAudio() → {unlock(),setEnabled(boolean),play(kind),dispose()}` com `kind: 'interact'|'scan'|'complete'`. `showScan(object)` exibe resultado, texto de simulação e botão de fechar; `setProgress(ids)` atualiza contador e selo.

- [x] Escrever teste de fluxo percorrendo a distância até pizza a partir do spawn com teclado, aguardar indicador `Escanear pizza`, ativar E, verificar categoria e simulação, fechar e recarregar; contador permanece em 1/5. Não expor teleporte em produção. Para cobertura dos cinco, usar teste de integração das regras e roteiro real pelos cinco pontos em QA.

```js
test('progresso válido reaparece sem depender de WebGL',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('crisfolio.scans.v1',JSON.stringify(['pizza','plant','vehicle','antenna','crate'])));
  await page.goto('/');
  await expect(page.locator('[data-discovered="5"]')).toBeVisible();
  await expect(page.getByText('Explorador da visão',{exact:true})).toBeVisible();
});
```

- [x] Executar os novos testes; confirmar falha antes de conectar scanner e HUD.
- [x] Implementar modos `scanning` e `scan-result`, com efeito de até 800ms, imediato quando movimento reduzido estiver ativo. Desabilitar dupla ativação. Registrar descoberta somente ao concluir; usar `AbortController` ou token de execução para impedir callbacks após descarte/falha.
- [x] Exibir “Simulação educativa — sem inferência de IA” no resultado, nunca porcentagens de confiança. Repetição mantém contador; quinta descoberta revela selo. Reinício abre confirmação explícita e depois chama `progress.reset()`.
- [x] Gerar efeitos com oscilador e envelope curto, após `AudioContext.resume()` decorrente de gesto. Iniciar volume baixo, oferecer botão com estado acessível e capturar bloqueio da API.

```js
const oscillator = context.createOscillator();
const gain = context.createGain();
oscillator.connect(gain); gain.connect(context.destination);
gain.gain.setValueAtTime(.025,context.currentTime);
gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.12);
oscillator.start(); oscillator.stop(context.currentTime+.13);
```

- [x] Rodar unitários, testes de scanner e build. Validar manualmente cinco objetos, repetição, selo, cancelamento do reinício e reinício confirmado.

### Tarefa 6: Resiliência, acessibilidade e entrega

**Arquivos:** modificar `src/game/runtime.js`, `src/ui/interface.js`, `src/ui/style.css`, `src/main.js`, `README.md`, `verify.mjs`, `e2e/game.spec.js`; remover imports antigos de `src/scene.js`, `src/style.css` e `src/visuals.css` somente após confirmar ausência de uso. Arquivos antigos podem ser removidos no mesmo passo, sem excluir o PDF.

**Interfaces:** preservar contratos anteriores; runtime chama `onFailure(message)` ao perder WebGL e `dispose()` remove RAF, listeners, observers, renderer e recursos do mundo/robô. `showFailure` oferece projetos diretos e nova tentativa, que descarta instância anterior antes de criar outra.

- [x] Adicionar testes de armazenamento bloqueado, contexto WebGL ausente, redução de movimento, foco, ausência de overflow e confirmação de reset:

```js
test('falha de WebGL preserva projetos',async({page})=>{
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return String(type).startsWith('webgl') ? null : original.call(this,type,...args);
    };
  });
  await page.goto('/');
  await page.getByRole('button',{name:'Explorar',exact:true}).click();
  await expect(page.getByRole('button',{name:'Tentar novamente'})).toBeVisible();
  await page.getByRole('button',{name:'Projetos',exact:true}).click();
  await page.locator('[data-project="rag"]').click();
  await expect(page.getByRole('dialog')).toBeVisible();
});
```

- [x] Rodar os testes de falha antes de implementar recuperação.
- [x] Limitar DPR inicial a 1.5 desktop e 1.25 móvel. Medir janelas de 120 quadros durante exploração visível; reduzir DPR em .25 após duas janelas consecutivas abaixo de 30 FPS, mínimo .75 e intervalo de 10s entre ajustes. Não medir aba oculta nem compilação inicial. Não prometer FPS sem medição em aparelho real.
- [x] Implementar resize com `ResizeObserver`, HUD respeitando safe areas e retrato/paisagem, pausa em `visibilitychange`, recuperação de contexto e armazenamento bloqueado inclusive ao obter `window.localStorage`.
- [x] Usar `matchMedia('(prefers-reduced-motion: reduce)')` para padrão, override manual em memória e efeitos sem flashes. Testar foco ao fechar painel e caminhos sem mouse. Checar em 390 × 844 e 844 × 390.
- [x] Atualizar `verify.mjs` para executar a nova suíte, preservando código de saída; documentar `npm run test:unit`, `npm run test:e2e`, `npm run build`, controles, simulação e limites dos testes emulados no README. Eliminar dependências dos seletores antigos.

```js
import { spawnSync } from 'node:child_process';
const result = spawnSync(process.execPath,['node_modules/@playwright/test/cli.js','test'],{stdio:'inherit'});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
```

- [x] Executar uma vez a suíte unitária, a suíte E2E desktop/mobile e o build final. Revisar capturas de entrada, praça, laboratório e scanner. Corrigir apenas falhas observadas e repetir verificações afetadas.
- [x] Entregar resumo do que funciona, comandos, caminho do código e limitações reais. Não declarar teste em celular físico ou 30 FPS se só houve emulação. Não publicar.

## Revisão de cobertura

| Requisito da spec | Tarefa |
| --- | --- |
| Dados reais, quatro projetos, PDF e contato diretos | 1 |
| Movimento normalizado, colisões, alvos e estados | 2 e 4 |
| Praça, estética, robô, câmera e laboratórios | 3 e 4 |
| Desktop, joystick, foco e retorno à praça | 1, 4 e 6 |
| Scanner simulado, cinco objetos, selo e persistência | 2 e 5 |
| Áudio opcional após gesto | 5 |
| Redução de movimento, qualidade e aba oculta | 4 e 6 |
| Falhas WebGL/armazenamento, retry e acesso HTML | 1, 2 e 6 |
| Testes, build, documentação e escopo local | Todas, consolidação na 6 |

Plano revisado contra a spec: as seis tarefas cobrem os critérios aprovados. Nenhuma alteração de implementação foi feita durante o planejamento.

## Execução

Seis tarefas implementadas e aprovadas nas revisões individuais. Revisão final do conjunto aprovada, sem pendências; entrega local concluída. Evidências e decisões estão em `.superpowers/sdd/2026-11-28-portfolio-game/progress.md`.
