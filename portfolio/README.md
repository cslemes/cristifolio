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

## Publicar no Cloudflare Workers

O Worker deve servir o conteúdo completo de `dist/`. O `index.html` na raiz de `portfolio/` é um arquivo de desenvolvimento: depende de módulos e estilos que o Vite transforma durante o build. Publicá-lo diretamente pode produzir uma página sem estilo ou sem o jogo.

O arquivo `wrangler.jsonc` identifica o Worker existente `cristifolio` e aponta os assets para `./dist`. Essa configuração explícita evita que o Wrangler tente reconfigurar o Vite automaticamente durante o deploy. O projeto não precisa do plugin Vite do Cloudflare para servir seus arquivos estáticos.

Para integração com Git no painel do Worker, em **Settings → Build**:

| Campo | Valor |
| --- | --- |
| Root directory | `portfolio` (se o repositório contém esta subpasta) |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

Se `package.json` já estiver na raiz do repositório conectado, deixe Root directory vazio. As mudanças, incluindo `wrangler.jsonc`, `package.json` e `package-lock.json`, precisam estar no repositório conectado para o próximo build usá-las. Não é necessário versionar `dist/`.

Para publicar pelo terminal, dentro de `portfolio/`, autenticado no Cloudflare:

```sh
npm ci
npm run build
npx wrangler deploy
```

Para envio manual de assets, selecione **todo o conteúdo de `dist/`**, preservando a pasta `assets/`. O `index.html` deve ficar na raiz da publicação, ao lado de `assets/`, `favicon.svg` e do currículo. Não cole o HTML no editor de código do Worker e não envie apenas `index.html`.

Para conferir localmente usando o runtime do Cloudflare, sem publicar:

```sh
npm run build
npx wrangler dev --local --name crisfolio-local
```

Com esse servidor ativo, `npm run verify:deployment` verifica CSS compilado, inicialização do jogo e abertura de um projeto no Chrome. Para verificar a publicação, use `npm run verify:deployment -- https://URL_DO_WORKER.workers.dev`.

Referências: [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/binding/) e [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).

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
