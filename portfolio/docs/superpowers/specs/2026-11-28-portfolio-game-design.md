# Crisfolio — design do portfólio explorável

Data: 28 de novembro de 2026.

Status: documento consolidado aprovado pelo usuário em conversa; autorizado o planejamento da implementação.

## Objetivo

Transformar o portfólio de Cristiano Lemes em uma experiência de exploração em terceira pessoa. O visitante controla um pequeno robô em uma praça futurista e descobre quatro projetos reais por meio de laboratórios abertos. A experiência deve funcionar em computador e celular, preservando acesso direto ao conteúdo profissional.

O projeto atual usa Vite, JavaScript e Three.js. A implementação será feita em `portfolio/`, aproveitando conteúdo, currículo e ferramentas de build existentes. A interface principal passará de página com rolagem a cenário ocupando a tela, com interface HTML sobreposta.

## Decisões aprovadas

- Personagem: pequeno robô expressivo, sem customização nesta versão.
- Ambiente: praça central compacta com quatro laboratórios abertos.
- Direção visual: cidade futurista low-poly, noturna, com neon ciano e violeta.
- Navegação: exploração livre, sem sequência obrigatória ou missões que bloqueiem conteúdo.
- Câmera: elevada, acompanhando o robô; sem exigir controle manual de rotação.
- Plataformas: computador com teclado e celular com controles de toque.
- Projetos: apresentação interativa para todos e uma atividade opcional de scanner.
- Scanner: simulação declarada, sem modelo de IA, backend ou chamadas pagas.
- Áudio: efeitos discretos de interação e scanner, com controle de som; sem música.
- Progresso: persistência local das descobertas, com opção de reiniciar.

## Jornada do visitante

1. A tela de entrada apresenta nome, especialidade e o botão “Explorar”. O menu também permite acessar os projetos diretamente.
2. Ao iniciar, o visitante vê uma orientação curta correspondente ao dispositivo e o robô na praça.
3. O visitante percorre caminhos curtos, reconhece a sinalização e se aproxima de um laboratório ou objeto escaneável.
4. Um indicador contextual apresenta a ação disponível. Interagir abre um projeto ou inicia o scanner.
5. Painéis de projeto pausam a movimentação e oferecem contexto, tecnologias e links disponíveis.
6. O menu permite consultar projetos, currículo e contato a qualquer momento, além de voltar à praça e ajustar som e movimento.

Não haverá cronômetro, penalidades, combate, autenticação, ranking, multiplayer ou conteúdo profissional bloqueado por progresso.

## Mundo e identidade visual

A praça central é o ponto inicial e a referência de orientação. Quatro caminhos conduzem a laboratórios visíveis, com placas em português e símbolos distintos. Elementos urbanos periféricos sugerem uma cidade maior, mas não criam áreas exploráveis adicionais.

O cenário combina formas geométricas simples, superfícies escuras, luz ambiente suficiente para leitura e detalhes emissivos ciano e violeta. O contraste deve revelar o robô, os obstáculos e as entradas mesmo em telas pequenas. Textos informativos ficam em HTML legível, sem depender de placas tridimensionais distantes.

Os modelos serão produzidos inicialmente com geometrias Three.js. O escopo não exige modelos externos, texturas pesadas ou pós-processamento caro. O robô terá uma silhueta identificável e animação simples de locomoção.

## Laboratórios e conteúdo

| Laboratório | Representação no cenário | Conteúdo real |
| --- | --- | --- |
| Conhecimento conectado | Documentos e núcleo de conhecimento | RAG Chatbot sobre documentação TOTVS Varejo; Python, embeddings multilíngues, Qdrant, Anthropic API e Docker. |
| Além do que se vê | Bancada de scanner e objetos de observação | Pizza-or-NotPizza: comparação zero-shot CLIP × SigLIP no Food-101. |
| Aprender a decidir | Pequena arena com agente robótico ilustrativo | Pesquisa de replicação KataCR, percepção YOLOv8 e aprendizado por reforço offline. |
| Percepção em movimento | Pista em miniatura com veículo e sensores | Experimentos no CARLA comparando sensor semântico, YOLO pré-treinado e fine-tuning. |

As representações são ilustrações conceituais dos projetos. Não serão apresentadas como demonstrações funcionais dos sistemas reais. A arena e a pista não serão minijogos adicionais.

Cada painel apresenta título, contexto, o que foi explorado e tecnologias. O currículo fornecido permanece a fonte dos fatos. Não inventar métricas, resultados de pesquisa, imagens de execução ou URLs específicas. Links confirmados de GitHub e LinkedIn e o PDF existente permanecem disponíveis; repositórios individuais só aparecem quando confirmados.

## Movimentação, câmera e interação

- Computador: WASD ou setas para mover; E para interagir; Escape para fechar painéis ou abrir o menu quando não houver painel.
- Celular: joystick virtual à esquerda e botão de interação à direita; botões explícitos para menu e fechamento de painéis.
- A direção de movimento corresponde à orientação fixa da câmera. O robô gira para a direção do deslocamento.
- Normalizar o movimento diagonal e usar tempo entre quadros para manter velocidade consistente.
- A câmera elevada mantém o personagem e seus arredores visíveis; adaptar distância e enquadramento à proporção da tela.
- Colisões simples limitam o deslocamento aos caminhos e impedem atravessar estruturas sólidas. Não é necessário um motor de física completo.
- O ponto inicial deve permanecer livre de obstáculos. “Voltar à praça” reposiciona o robô e a câmera sem apagar descobertas.
- Quando vários alvos estiverem próximos, selecionar um único alvo elegível pela menor distância. Não permitir ativar objetos fora do raio de interação.
- Enquanto houver menu, painel ou resultado de scanner aberto, bloquear deslocamento e limpar entradas pressionadas. Perda de foco e mudança de aba também limpam entradas.

## Scanner opcional

Cinco objetos distribuídos por locais acessíveis: pizza, planta, veículo, antena e caixa. Cada um tem identificador estável, categoria e explicação educativa curtas.

Fluxo: aproximar-se → indicador “Escanear” → tecla E ou botão de toque → efeito curto de enquadramento → cartão de resultado → retorno à exploração.

O cartão identifica a categoria previamente definida e relaciona o exemplo a classificação de imagens e modelos de visão-linguagem. A interface e o laboratório informam que o reconhecimento é uma simulação. Não mostrar confiança numérica fictícia ou sugerir inferência real.

O contador apresenta descobertas únicas de 0/5 a 5/5. Repetir um scan permite rever o conteúdo, sem incrementar o contador. A quinta descoberta concede o selo visual “Explorador da visão”; esse selo é local e não uma certificação.

As descobertas são salvas em `localStorage`, com chave versionada e validação de identificadores. Se o armazenamento estiver indisponível ou corrompido, a atividade segue com progresso em memória. Reiniciar pede confirmação e apaga somente o estado do scanner deste portfólio.

## Interface, acessibilidade e áudio

O menu contém acesso direto aos quatro projetos, currículo, contato, controles, som, redução de movimento, retorno à praça e reinício das descobertas.

Usar elementos HTML semânticos, foco visível, navegação por teclado e alvos de toque confortáveis. Painéis devem receber foco ao abrir e devolvê-lo ao elemento acionador ao fechar. Informações essenciais não dependem somente de cor, som ou posição no mundo.

Respeitar `prefers-reduced-motion` e oferecer ajuste manual. Nesse modo, remover oscilações decorativas e transições longas; manter apenas a movimentação necessária à navegação, com câmera de acompanhamento estável. O conteúdo pode ser consultado diretamente sem controlar o personagem.

Efeitos sonoros serão discretos e gerados localmente, inicializados somente após gesto do usuário. O controle de som é visível; falhas ou bloqueio de áudio não impedem interação. Não haverá música ou reprodução de som antes da entrada voluntária.

## Estrutura técnica proposta

Manter Vite e Three.js, sem backend. Separar responsabilidades em módulos pequenos:

| Módulo | Responsabilidade e contrato |
| --- | --- |
| Dados do portfólio | Fornecer projetos, links e textos; não depender de Three.js. |
| Mundo | Construir cenário e retornar objetos visuais, limites, colisores, ponto inicial e alvos de interação. |
| Personagem | Manter posição, orientação e animação; receber direção e tempo, respeitando os colisores. |
| Entrada | Converter teclado e joystick em intenção de movimento e interação; permitir bloqueio e limpeza. |
| Câmera | Acompanhar o personagem e adaptar o enquadramento e a preferência de movimento. |
| Interações | Escolher o alvo elegível e emitir a ação de abrir projeto ou escanear. |
| Scanner e progresso | Gerenciar descobertas únicas, conclusão e persistência; independente da renderização. |
| Interface | Renderizar menu, orientações, indicadores e painéis; gerenciar foco e pausa. |
| Áudio | Reproduzir efeitos após gesto e obedecer ao controle de som. |
| Aplicação | Inicializar módulos, organizar estados e administrar o ciclo de renderização e descarte. |

Estados explícitos: entrada, exploração, projeto aberto, scanner em execução, resultado do scanner e menu aberto. Somente exploração aceita deslocamento. A UI recebe dados e ações; não precisa percorrer diretamente os objetos da cena para consultar conteúdo.

## Desempenho e falhas

- Limitar densidade de pixels, reutilizar geometrias e materiais e reduzir chamadas de desenho quando viável.
- Priorizar materiais emissivos e iluminação simples em vez de numerosas luzes e sombras em tempo real.
- Reduzir automaticamente qualidade de renderização em telas pequenas ou sob queda sustentada de desempenho, sem remover conteúdo ou controles.
- Pausar o ciclo de animação com a aba oculta e limitar o delta ao retornar.
- Redimensionar renderização e câmera ao girar o celular, preservando a área útil dos controles.
- Se WebGL falhar ou o contexto for perdido, disponibilizar o acesso HTML a projetos, currículo e contato, com mensagem clara e opção de tentar novamente.
- Falhas no armazenamento e áudio não bloqueiam exploração nem consulta ao portfólio.

Meta de desempenho: buscar ao menos 30 quadros por segundo em celular de referência, a validar em aparelho real. Emulação de viewport não comprova desempenho de GPU móvel; relatar essa limitação quando não houver aparelho disponível.

## Critérios de aceitação

1. A entrada inicia uma praça 3D com robô controlável, câmera elevada e quatro laboratórios abertos identificáveis.
2. Teclado e controles de toque permitem deslocamento e interação; movimento diagonal não dá vantagem de velocidade.
3. Colisões mantêm o robô fora das estruturas e dentro da área explorável; retorno à praça recupera uma posição válida.
4. Cada laboratório abre o projeto correspondente. Abrir e fechar painel interrompe e restaura corretamente o controle e o foco.
5. Os cinco scans geram resultados declaradamente simulados, sem repetição no contador. O quinto libera o selo.
6. Atualizar a página restaura descobertas válidas; reiniciar limpa somente esse progresso. Armazenamento indisponível não quebra a atividade.
7. Projetos, PDF e contato são acessíveis sem percorrer o mundo, inclusive no modo sem WebGL.
8. Preferência de movimento reduzido e controle de som funcionam; a aba oculta não continua a renderizar desnecessariamente.
9. Interface utilizável em desktop e viewport móvel de 390 × 844, sem transbordamento horizontal e com painéis roláveis quando necessário.
10. Build de produção concluído e ausência de erros JavaScript nos fluxos principais testados.

## Estratégia de verificação

Usar verificações unitárias para regras que podem falhar independentemente do visual: movimento e colisões, escolha de alvo, bloqueio de entradas e persistência idempotente das descobertas. Usar Playwright para entrada, interação com projetos, scanner, reinício, acesso direto, foco, controles de toque, movimento reduzido e falhas de WebGL/armazenamento.

Revisar capturas de desktop e celular para legibilidade, enquadramento e hierarquia. Verificar o build estático e o download real do PDF. Descrever separadamente verificações automatizadas e testes efetivamente feitos em aparelhos reais.

## Limites e entrega

A entrega desta fase é este design, seguida de revisão pelo usuário e plano de implementação. Não há alterações de código autorizadas por esta etapa documental. Publicação, domínio e hospedagem não foram definidos neste brainstorming e não fazem parte deste escopo de implementação local.

O diretório atual não é um repositório Git; o documento é salvo localmente, sem commit. A implementação não exige criar ou conectar um repositório remoto.
