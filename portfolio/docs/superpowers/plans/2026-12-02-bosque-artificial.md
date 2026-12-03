# Bosque Artificial Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrar o bosque tecnológico e a paleta aprovados ao portfólio jogável.

**Architecture:** Reutilizar o construtor instanciado de `world.js`, o layout de interações e os sistemas existentes. Separar a construção ambiental em `forest.js` e as texturas procedurais em `world-textures.js`, mantendo o descarte centralizado no builder. O runtime recebe apenas nova cor de fundo e névoa.

**Tech Stack:** Three.js 0.180, Vite, JavaScript, Node test runner e Playwright já instalados.

**Spec:** `docs/superpowers/specs/2026-12-02-bosque-artificial-design.md` (aprovado).

## Global Constraints

- Texturas procedurais de até 256 × 256, exceto placas textuais existentes.
- Preservar robô, controles, câmera de acompanhamento, conteúdo dos projetos, scanner, progresso salvo, áudio opcional, acesso direto e fallback.
- Evitar novas dependências, reflexos em tempo real, sombras dinâmicas e pós-processamento pesado.
- Não inclui combate, novos personagens, ciclo de dia e noite ou publicação automática.
- Manter IDs, spawn, limites e coordenadas dos alvos existentes; detalhes ambientais não podem bloquear a aproximação dos nove alvos.

## Review Focus

- Tela móvel estreita: árvores não escondem robô, placas ou aproximação dos terminais.
- Reentrada no 3D: texturas e materiais são liberados sem invalidar a nova cena.
- Obstáculos novos: aparência e colisão coerentes; nenhum alvo isolado.
- WebGL indisponível ou movimento reduzido: acesso ao conteúdo continua funcionando.
- Texturas no ambiente Node sem DOM: testes continuam possíveis com fallback sem mapa.

### Task 1: Materiais e infraestrutura de renderização

**Files:** modificar `src/game/world.js`; criar `src/game/world-textures.js`; estender `tests/world.test.js`.

**Interfaces:** `createWorld()` mantém `{group, targets, colliders, bounds, spawn, dispose}`. `createWorldTexture(kind)` retorna CanvasTexture ou null quando não há contexto 2D. `kind` aceita `grass` e `stone`; resolução 256 × 256, padrão determinístico. O builder registra e descarta cada mapa uma vez.

- [ ] Registrar baseline: `npm run test:unit`, `npm run build`, contagens de instâncias/triângulos do mundo e captura da câmera atual. Guardar evidências em `.superpowers` ignorado.
- [ ] Acrescentar teste de ciclo de vida que cria dois mundos, descarta o primeiro duas vezes e confirma que o segundo mantém recursos próprios válidos; verificar descarte único por recurso.
- [ ] Rodar `node --test tests/world.test.js` antes da implementação para identificar a cobertura existente e eventual falha nova.
- [ ] Implementar mapas procedurais, materiais compartilhados e registro de recursos no builder. Preservar fallback sem DOM; usar geometria de baixa resolução para copas, pedras e montanhas.
- [ ] Verificar textura 256 × 256 e descarte em navegador; executar testes unitários. Não criar testes que apenas espelhem valores de cores.
- [ ] Commit dos materiais e ciclo de vida após os checks.

### Task 2: Bosque e terminais integrados ao layout

**Files:** criar `src/game/forest.js`; modificar `src/game/world.js`, `src/game/runtime.js`; estender `tests/world.test.js` se necessário.

**Interfaces:** `buildForest(builder, palette)` retorna array de AABBs `{minX,maxX,minZ,maxZ}` de obstáculos ambientais. Usa `builder.box`, `builder.shape` e materiais compartilhados. `createWorld` une esses obstáculos aos existentes. `layout.js` continua fonte de spawn, bounds e targets.

- [ ] Reutilizar o teste existente `the plaza connects four labs and five scan targets to the spawn`: já percorre a grade com raio .4 e os colliders do mundo. Atualizar somente a descrição para bosque e rodar após integrar os obstáculos; não duplicar esse teste.
- [ ] Substituir `buildPlaza` e `buildSkyline` por clareira, trilhas, montanhas, vegetação determinística e reservatório. Posicionar lago fora do trajeto principal; borda artificial e água devem ficar fora da área transitável ou receber colisão coerente.
- [ ] Distribuir árvores em grupos no perímetro, mantendo a frente do mapa e linhas de visão abertas. Aplicar verdes/jade/dourado/azulado às copas e lilás/coral/amarelo às flores. Reservar espaço livre em torno de alvos e scanner.
- [ ] Revestir terminais existentes com pedra, metal claro, musgo e circuitos; preservar seus modelos específicos e placas. Colunas dentro dos colliders existentes. Acrescentar sensores, cabos baixos laterais, arco quebrado e máquina abandonada fora das rotas.
- [ ] Ajustar luz hemisférica, sol, fundo e névoa para o ambiente diurno; manter contraste do robô. Não alterar controles nem implementar nova animação.
- [ ] Executar testes unitários, verificar todas as aproximações e comparar contagens de renderização com baseline; reduzir materiais ou geometria caso o custo cresça desproporcionalmente.
- [ ] Commit do cenário integrado após os checks.

### Task 3: Verificação no jogo real e entrega local

**Files:** usar `e2e/`, `playwright.config.js`, testes existentes; atualizar este plano com resultados. Capturas e medições locais ficam em `.superpowers` ignorado.

- [ ] Rodar `npm run build` e `npm run test:e2e`; confirmar aprovação ou explicar skips de perfil existentes. Corrigir regressões introduzidas.
- [ ] Capturar câmera real no spawn e nos quatro terminais em desktop e viewport 390 × 844. Inspecionar robô, placas e caminhos. Ajustar árvores se ocultarem conteúdo e repetir apenas checks afetados.
- [ ] Verificar os cinco itens do scanner, entrada/saída/reentrada, movimento reduzido e fallback; aproveitar cobertura existente de Playwright.
- [ ] Comparar build comprimido, draw calls, triângulos e quantidade de texturas com baseline. Não afirmar FPS em celular real a partir de emulação desktop.
- [ ] Revisar diff quanto a descarte, interações, dependências e arquivos indevidos; executar checks finais correspondentes às últimas mudanças.
- [ ] Entregar URL local funcional do jogo para inspeção e breve resultado dos testes. Sem push ou deploy neste escopo.

## Execução proposta

Execução direta nesta sessão: as três tarefas dependem do mesmo builder e layout, e a mudança é predominantemente visual. Uma revisão final independente pode verificar a integração. Aguardando escolha do método conforme writing-plans.
