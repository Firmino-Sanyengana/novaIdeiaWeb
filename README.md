# Finanças Angola

Site estático (HTML, CSS e JavaScript puro) com notícias do mercado financeiro angolano e uma calculadora de juros compostos. Este README documenta a dockerização do projecto e o processo de deploy via **Dokploy**.

## Estrutura do projecto

```
financas-angola/
├── index.html                    # Página inicial (notícias) — protegida por login
├── calculadora.html              # Calculadora de juros compostos — protegida por login
├── login.html                    # Tela de login / criação de conta
├── css/
│   ├── index.css
│   ├── calculadora.css
│   ├── noticia-tempo-real.css
│   └── login.css                 # Estilos da tela de login (novo)
├── js/
│   ├── script.js                 # Menu mobile (ver "Correcções")
│   ├── noticia.js
│   ├── noticia-tempo-real.js
│   ├── calculadora-grafico.js
│   ├── auth.js                   # Registo/login/sessão via localStorage (novo)
│   ├── login.js                  # Interacção da tela de login (novo)
│   └── sessao.js                 # Nome do utilizador + logout (novo)
├── Dockerfile
├── nginx.conf
├── docker-compose.yml
└── .dockerignore
```

## Correcções aplicadas antes da dockerização

Durante a análise do projecto foram encontrados dois problemas que impediam o site de funcionar correctamente, especialmente em dispositivos móveis:

1. **`css/grafico.css`** era referenciado no `index.html` mas não existia no projecto (ficheiro em falta) → referência removida.
2. **`js/script.js`** era referenciado mas não existia. O CSS (`css/index.css`) já continha as regras para o botão de menu móvel (`.botao-menu-movel`) e para mostrar/ocultar o menu (`nav ul.mostrar`), mas faltava o botão no HTML e o próprio ficheiro JavaScript. Foi criado o botão de hambúrguer no cabeçalho e o `js/script.js` com a lógica de abrir/fechar o menu em ecrãs pequenos (≤768px).

Com isto, a navegação em telemóvel passa a funcionar correctamente (antes o menu simplesmente desaparecia em ecrãs pequenos sem nenhuma forma de o abrir).

O site já possuía `@media queries` responsivas em `index.css` e `calculadora.css` (breakpoints em 992px, 768px, 576px/480px), por isso o essencial da responsividade mobile já estava implementado — faltava apenas o comportamento do menu.

## Autenticação (Login e Cadastro)

Foi adicionada uma tela de login antes do acesso ao site:

- **`login.html`** — página com duas abas: **Entrar** e **Criar conta**, na mesma paleta de cores do site.
- **`js/auth.js`** — lógica de registo, login, sessão e logout.
- **`js/login.js`** — interacção da página de login (alternância de abas, mostrar/ocultar senha, validações, mensagens de erro/sucesso).
- **`js/sessao.js`** — mostra o nome do utilizador autenticado e trata o botão "Sair" no `index.html` e na `calculadora.html`.

**Como funciona:**
- Os dados de utilizadores (nome, e-mail, senha) e a sessão activa ficam guardados no **`localStorage`** do navegador — não há nenhum servidor/backend de autenticação.
- Ao criar conta, o utilizador é automaticamente autenticado e redireccionado para a página inicial.
- `index.html` e `calculadora.html` verificam a sessão logo no `<head>` (`Auth.exigirAutenticacao()`); se não houver sessão activa, redireccionam para `login.html`.
- O botão **Sair** (no cabeçalho) termina a sessão e volta para o login.

**Limitação importante (por ser 100% client-side):**
Este mecanismo é adequado para demonstração/protótipo, mas **não é seguro para dados sensíveis reais** — qualquer pessoa com acesso ao navegador pode inspeccionar o `localStorage`. Para um cenário de produção com dados reais, o recomendável é mover a autenticação para um backend próprio (ex: Node/Express + base de dados + hashing com bcrypt + JWT/cookies httpOnly), tal como já fizeste noutros projectos.

## Dockerização

O projecto é 100% estático (não tem backend/API própria — os dados de notícias vêm de APIs externas directamente do browser), por isso a imagem usa **Nginx (alpine)** apenas para servir os ficheiros, o que resulta numa imagem final leve e rápida de arrancar.

### Principais elementos

- **`Dockerfile`**: baseado em `nginx:1.27-alpine`; remove a página/config padrão do Nginx, copia os ficheiros do site para `/usr/share/nginx/html`, aplica um `nginx.conf` próprio, expõe a porta `80` e define um `HEALTHCHECK` no endpoint `/healthz`.
- **`nginx.conf`**: configuração do servidor com:
  - `location /healthz` — endpoint de saúde (usado pelo `HEALTHCHECK` do Docker e pelo Dokploy).
  - Cache agressivo para `.css`/`.js` (7 dias) e imagens/fontes (30 dias).
  - `try_files` para HTML sem cache (para garantir que a versão mais recente do site é sempre servida).
  - Cabeçalhos de segurança (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
  - `gzip` activado para css/js/json/svg.
- **`.dockerignore`**: evita copiar ficheiros desnecessários (README, docker-compose, etc.) para dentro da imagem.
- **`docker-compose.yml`**: útil para testar localmente antes do deploy (mapeia a porta `4001` do host para a porta `80` do contentor).

### Testar localmente

```bash
# Build da imagem
docker build -t financas-angola .

# Correr o contentor
docker run -d -p 4001:80 --name financas-angola financas-angola

# Ou, usando docker-compose
docker compose up -d --build
```

Depois abrir `http://localhost:4001` no browser (testar também em modo responsivo/telemóvel para confirmar o menu).

Para parar:

```bash
docker compose down
# ou
docker stop financas-angola && docker rm financas-angola
```

## Deploy via Dokploy

1. Fazer *push* deste projecto para um repositório Git (GitHub, GitLab, etc.) — o Dokploy pode construir directamente a partir de um repositório.
2. No painel do Dokploy, criar uma nova aplicação do tipo **Docker/Dockerfile** (ou **Compose**, se preferir usar o `docker-compose.yml` incluído).
3. Apontar o *Build Context* para a raiz deste projecto (onde está o `Dockerfile`).
4. Definir a porta interna do contentor como `80` (o Dokploy trata do proxy/HTTPS externo automaticamente através do Traefik).
5. (Opcional) Configurar o domínio/subdomínio pretendido nas definições de *Domains* da aplicação no Dokploy.
6. Fazer o deploy. O Dokploy vai:
   - construir a imagem a partir do `Dockerfile`;
   - correr o `HEALTHCHECK` (`/healthz`) para confirmar que o contentor está saudável;
   - expor o site através do domínio configurado, com HTTPS automático (Let's Encrypt via Traefik).

Não é necessária nenhuma variável de ambiente nem base de dados — o site é totalmente estático.

## Notas

- As notícias em tempo real (`js/noticia-tempo-real.js`) e as imagens (`js/noticia.js`) dependem de serviços externos (`api.rss2json.com`, `news.google.com`, `images.unsplash.com`) acedidos directamente do browser do utilizador; não é necessário nenhum proxy no servidor para isso.
- Se mais tarde quiser adicionar HTTPS "de origem" sem passar pelo proxy do Dokploy, ou servir múltiplos domínios/idiomas, o `nginx.conf` pode ser expandido conforme necessário.
