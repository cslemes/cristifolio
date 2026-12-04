# Ilha Flutuante Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrar ilha finita no espaço ao bosque jogável, com vista próxima e bordas perceptíveis.

**Architecture:** `island.js` constrói base e estrelas; `forest.js` mantém vegetação e terminais no topo. `world.js` centraliza recursos e descarte. Câmera e runtime ajustam enquadramento e ambiente sem alterar coordenadas de jogo.

**Tech Stack:** Three.js, Vite, JavaScript, Node test runner e Playwright existentes.

**Spec:** `docs/superpowers/specs/2026-12-03-ilha-flutuante-design.md` (aprovado).

## Global Constraints

- Preservar coordenadas e IDs dos nove alvos, scanner, conteúdo, controles, progresso, áudio opcional e fallback.
- O limite atual de movimento deve caber integralmente sobre o topo da ilha, incluindo o raio do robô.
- Não adicionar bibliotecas, grandes imagens, pós-processamento ou luzes dinâmicas por núcleo.
- Não alterar a animação da home. Não adicionar quedas, física vertical ou oscilação obrigatória.
- Entrega local primeiro; não publicar neste plano.

## Review Focus

- Cantos do mapa e raio do robô: nenhum ponto transitável sem chão.
- Decoração periférica: árvores, pedras, sensores e suas sombras apoiados no topo finito.
- Câmera em retrato e nas extremidades: personagem legível, borda e espaço perceptíveis, controles intactos.
- Reentrada: geometria das estrelas e novos materiais descartados uma vez, sem invalidar outro mundo.
- Movimento reduzido e fallback: sem animação ambiental obrigatória ou dependência nova para acessar conteúdo.

### Task 1: Ilha e céu com ciclo de vida

**Files:** criar `src/game/island.js`; modificar `src/game/forest.js`, `src/game/world.js`, `tests/world.test.js` e `e2e/world-resources.spec.js`.

**Interfaces:** `buildIsland(builder, palette)` desenha camadas instanciadas. `createStarfield()` retorna `THREE.Points`; `world.js` descarta sua geometria e material. `createWorld()` mantém a interface atual. O builder aceita geometrias adicionais para perfil em camadas, sem modificar interação.

- [ ] Registrar baseline de build e testes unitários no checkout isolado.
- [ ] Acrescentar teste de raycast para chão nos cantos e bordas transitáveis e ausência de chão longe da ilha; rodar e observar falha no terreno infinito atual.
- [ ] Substituir planos de 168 unidades por topo octogonal de raio 29 e superfície y=0. Esse octógono contém os limites existentes [-20,20]²; verificar geometria real, não só constantes.
- [ ] Construir laterais, base afunilada, costelas metálicas e faixas/núcleos luminosos com geometrias compartilhadas.
- [ ] Remover montanhas e reposicionar decoração fora da ilha para margem segura; preservar os obstáculos e alvos acessíveis.
- [ ] Criar estrelas determinísticas em uma Points, sem textura externa, fora do volume explorável; integrar descarte.
- [ ] Estender verificação de recursos para Points e todos os mapas não textuais; rodar testes de ciclo de vida e navegação. Commit após checks.

### Task 2: Enquadramento próximo e verificação completa

**Files:** modificar `src/game/camera.js`, `src/game/runtime.js` e, se necessário, `tests/world.test.js`; usar testes existentes `e2e/`.

**Interfaces:** `createFollowCamera(camera)` preserva `resize(aspect)`, `snap(position)` e `update(position,dt,reducedMotion)`. O runtime mantém fundo escuro e remove a névoa diurna; câmera enxerga a ilha e estrelas.

- [ ] Ajustar distância e inclinação para vista próxima com bordas visíveis no percurso; ajustar enquadramento responsivo sem mudar os controles.
- [ ] Definir fundo espacial e iluminação simples, com preenchimento inferior para faces da base; estrelas estáticas.
- [ ] Executar testes unitários e E2E completos, incluindo nove alvos, reentrada, fallback, movimento reduzido e mobile.
- [ ] Capturar spawn, quatro terminais e bordas em desktop e retrato; inspecionar escala do robô, placas, chão e decoração. Corrigir somente problemas observados.
- [ ] Comparar build comprimido, draw calls, triângulos e texturas com baseline; relatar ausência de medição em celular físico.
- [ ] Revisão independente final; resolver achados importantes, repetir checks afetados e registrar decisões. Commit e entregar URL local funcional.

## Execução

Execução direta preservada da preferência do usuário. O desenho aprovado autoriza a integração; escolhas de geometria e enquadramento são decisões rotineiras da implementação. Revisão final independente conforme executing-plans.

### Ampliação: vida no parque (solicitada pelo usuário durante execução)

Criar `src/game/park-life.js`: `createParkLife()` retorna `{group, update(dt, reducedMotion, player), dispose}`. Integrar `world.update(dt, reducedMotion, playerPosition)` ao loop existente. Cinco residentes, rotas elípticas em regiões livres, peças compartilhadas em seis lotes instanciados. Sem novas dependências, colisões ou interações. Tempo limitado por frame, pause perto do jogador, parada integral com movimento reduzido.

- [x] Teste de trajetos por 120 segundos simulados, separação de obstáculos/alvos, presença de cinco residentes e congelamento integral; RED sem update e GREEN após implementar.
- [x] Corrigir legibilidade das placas apontada pela revisão: ampliar gradualmente ao se aproximar, verificar projeção de letras com pelo menos 11 px em retrato. Teste de navegador RED a 5,86 px; GREEN após ajuste.
- [ ] Reexecutar suíte completa, conferir visualmente e revisar o acréscimo antes da entrega.
