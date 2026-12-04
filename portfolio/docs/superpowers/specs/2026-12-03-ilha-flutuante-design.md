# Ilha flutuante com bosque tecnológico

## Intenção

Apresentar o bosque aprovado como uma ilha suspensa no espaço, inspirada na ideia de cidade flutuante mencionada pelo usuário. Mostrar bordas e infraestrutura inferior sem perder a leitura do robô e dos projetos. Preservar a paleta variada, vegetação, água e terminais existentes.

## Abordagens e escolha

- Vista panorâmica: evidencia a ilha inteira e sua base, mas reduz a escala do robô e das placas.
- Vista próxima: prioriza exploração e leitura dos projetos; escolhida pelo usuário na prévia. As bordas aparecem conforme o enquadramento e a posição do jogador.

Prévia de referência: `.superpowers/brainstorm/135-1796346558/content/floating-island-close.html`. O protótipo é descartável; seus controles de rotação e vista geral são instrumentos de comparação, não novas funções automaticamente incluídas no jogo.

## Implementação proposta

Substituir o chão extenso por uma plataforma finita com cobertura vegetal, faces laterais de rocha e metal e base em camadas. Distribuir faixas e núcleos luminosos na estrutura inferior; usar céu escuro e estrelas estáticas agrupadas em uma geometria. Reposicionar árvores e decoração que hoje ficam além da plataforma, evitando objetos sem suporte.

A câmera continua acompanhando o robô, com enquadramento próximo inspirado na opção escolhida. Ajustar distância e inclinação na câmera real para equilibrar legibilidade e percepção das bordas em desktop e celular. Não exigir ilha inteira na tela durante a exploração.

Preservar coordenadas e IDs dos nove alvos, scanner, conteúdo, controles, progresso, áudio opcional e fallback. O limite atual de movimento deve caber integralmente sobre o topo da ilha, incluindo o raio do robô; a borda externa será decorativa e inacessível. Não adicionar quedas ou física vertical. Não alterar a animação da home.

## Leveza e limites

Reutilizar materiais, texturas pequenas e instanciamento. Não adicionar bibliotecas, grandes imagens, pós-processamento ou luzes dinâmicas por núcleo. A suspensão será comunicada pela geometria e pelo espaço ao redor, sem oscilação obrigatória do mundo ou da câmera. Respeitar movimento reduzido.

Verificar acesso aos quatro projetos e cinco objetos, chão sob toda a área transitável, descarte de recursos e câmera em telas móveis. Comparar build e contagens de renderização antes/depois; não afirmar desempenho em celular físico a partir de emulação.

## Decisões do implementador

Formato exato da silhueta, espessura das camadas, quantidade de estrelas e distribuição dos detalhes serão ajustados para legibilidade e custo. Entregar versão jogável local para avaliação; publicação será tratada após a integração e as verificações.
