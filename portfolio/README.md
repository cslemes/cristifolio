# Crisfolio

Portfólio explorável de Cristiano Lemes. Controle um robô em uma praça futurista, visite quatro laboratórios e use o scanner em cinco objetos. Projetos, currículo e contato estão disponíveis desde a entrada, inclusive se a praça 3D estiver indisponível.

## Executar localmente

```sh
npm ci
npm run dev
```

Abra a URL exibida pelo Vite. Para gerar e conferir o site estático localmente:

```sh
npm run build
npm run preview
```

A saída fica em `dist/`, incluindo o currículo em PDF.

## Controles

- Teclado: WASD ou setas para mover. Pressione E perto de um laboratório ou objeto. Escape fecha o painel ou abre o menu durante a exploração.
- Toque: mova o joystick à esquerda e toque na ação que aparece à direita quando estiver perto de um alvo.
- Menu: retome a exploração, volte ao centro da praça, acesse o conteúdo profissional, altere som e movimento ou reinicie as descobertas após confirmação.

O scanner é uma simulação educativa com categorias predefinidas. As descobertas são salvas no navegador quando o armazenamento está disponível. O som começa desligado e as animações seguem a preferência de movimento do sistema até que o visitante ajuste a opção no menu.

## Código

- `index.html` contém a entrada e a estrutura da interface.
- `src/data/portfolio.js` contém os dados dos projetos e contatos.
- `src/game/` contém o cenário Three.js e as regras de exploração, scanner e progresso.
- `src/ui/` contém controles, painéis e estilos responsivos.
- `public/curriculo-cristiano-lemes.pdf` é o currículo para download.

## Verificação

Com Google Chrome instalado:

```sh
npm run test:unit
npm run test:e2e
npm run build
```

`node verify.mjs` também executa a suíte Playwright e repassa seus argumentos e código de saída. O Playwright inicia o servidor Vite, reutilizando uma instância existente na porta 5173 quando aplicável. A suíte usa Chrome desktop e emulação de toque e viewport em 390 × 844 e 844 × 390. FPS e comportamento em um celular físico ainda precisam ser medidos no aparelho.
