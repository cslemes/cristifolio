# Bosque artificial — direção visual

## Intenção e escolhas aprovadas

Transformar o cenário do portfólio em um bosque artificial antigo, retomado pela vegetação, com partes tecnológicas ainda funcionando. O usuário escolheu o bosque na comparação visual, pediu detalhes futuristas inspirados na relação entre natureza e tecnologia de Horizon Zero Dawn e aprovou a ampliação da paleta. A linguagem continua estilizada e leve, com referência inicial a Breath of the Wild.

Referência local: `.superpowers/brainstorm/1323-1796262267/content/artificial-forest-colors.html` e seu módulo `nature-studies.js`. São estudos descartáveis de aparência, não código pronto para produção.

## Abordagens consideradas

- Campos abertos com ruínas: caminhos mais visíveis, menor sensação de floresta; alternativa não escolhida.
- Bosque com água e musgo: maior sensação de descoberta; escolhido e refinado pelo usuário com infraestrutura tecnológica e cores variadas.

Escolha técnica proposta pelo implementador: continuar com geometria simples, materiais compartilhados, instanciamento e texturas procedurais pequenas em Three.js. Modelos externos detalhados e grandes texturas não são necessários para esta direção.

## Escopo da mudança

- Substituir praça e skyline futuristas por clareira, árvores, rochas, montanhas distantes e ruínas de uma instalação artificial.
- Usar copas verdes, jade, douradas e azuladas; flores lilás, coral e amarelas; lago azul; metal claro sobre estruturas escuras, ciano nos terminais e âmbar em detalhes secundários.
- Integrar os quatro projetos a terminais visualmente distintos, mantendo identificação textual e ícones; cor não será o único indicador.
- Adicionar cabos próximos das trilhas, sensores, arco danificado e segmentos metálicos na margem do lago.
- Adaptar iluminação e névoa para atmosfera diurna suave, mantendo contraste entre robô, terreno e pontos de interação.

## Integração e limites

Preservar robô, controles, câmera de acompanhamento, conteúdo dos projetos, scanner, progresso salvo, áudio opcional, acesso direto e fallback. A prévia serve de referência visual; coordenadas e escala serão adaptadas ao mapa jogável existente. Preservar IDs e posições de interação sempre que possível. Toda mudança de obstáculo terá colisão correspondente; vegetação decorativa não bloqueará os percursos. O lago ficará fora dos caminhos ou terá travessia visual coerente.

Árvores serão colocadas principalmente no perímetro, com copas menores perto dos percursos. A visibilidade do robô e dos terminais será conferida da câmera real em desktop e celular, não apenas da vista aérea do estudo.

Não inclui combate, novos personagens, ciclo de dia e noite ou publicação automática. Não copiar personagens, modelos ou assets dos jogos de referência.

## Leveza e verificação

Texturas procedurais de até 256 × 256, exceto placas textuais existentes. Reutilizar geometrias e materiais e instanciar vegetação e peças repetidas. Evitar novas dependências, reflexos em tempo real, sombras dinâmicas e pós-processamento pesado. Descartar texturas, materiais e geometrias ao desmontar o mundo.

Comparar chamadas de desenho, triângulos e tamanho do build antes/depois, corrigindo aumentos desproporcionais. Executar build, testes existentes pertinentes e navegação dos quatro projetos e scanner. Conferir entrada/saída do modo 3D, fallback, movimento reduzido e telas móveis. Medições automatizadas não equivalem a garantia de FPS em celulares reais; relatar essa limitação.

## Decisões deixadas à implementação

Distribuição determinística das árvores e flores, quantidade de detalhes, tons exatos, ajustes finos de iluminação e reposicionamento de decoração para evitar oclusão. O escopo é uma mudança visual sobre os sistemas existentes, sem nova arquitetura de jogo.
