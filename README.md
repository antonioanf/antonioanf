Quero criar o README do meu perfil do GitHub (usuário: antonioanf) no estilo "terminal cinematográfico": cada seção é um card SVG animado, com tema AZUL. Não copie nenhum perfil existente; crie um design próprio.

━━━━━━━━━━━━━━━━━━━━━━━━━━
0. ESTRUTURA DO PROJETO
━━━━━━━━━━━━━━━━━━━━━━━━━━
- Crie uma pasta nova (fora do portfólio), ex.: C:\Projetos\antonioanf, que será o repositório especial antonioanf/antonioanf (o README dele aparece no perfil).
- Estrutura:
  README.md
  assets/            → SVGs gerados (header, about, stack, stats, streak, languages, projects, links, push)
  scripts/gerar.mjs  → script Node que busca os dados na API do GitHub e gera os SVGs
  .github/workflows/atualizar.yml → GitHub Action que roda o script todo dia e faz commit dos SVGs
- Os SVGs são independentes (sem JS, porque o GitHub não executa script): animações só com CSS dentro do SVG (@keyframes) ou SMIL. Todos com largura 840, fundo próprio e cantos arredondados.

━━━━━━━━━━━━━━━━━━━━━━━━━━
1. PALETA E ESTILO (AZUL)
━━━━━━━━━━━━━━━━━━━━━━━━━━
- Fundo dos cards: #070b14, borda 1px #13233f, rx 14.
- Azul principal: #2563eb; azul claro: #60a5fa; azul escuro: #1e3a8a; ciano de destaque (pouco): #38bdf8.
- Texto: #e2e8f0; texto secundário: #64748b.
- Fonte mono: "JetBrains Mono", "Fira Code", monospace (com fallback).
- Cabeçalho de cada card: um quadradinho azul + título em negrito + um "comando" em cinza ao lado, ex.: "■ about  git log --graph".
- Elementos em "pixels/blocos" (quadrados de 8–10px com gap de 2px) como linguagem visual.
- Brilho sutil: um gradiente radial azul muito fraco no fundo de cada card.

━━━━━━━━━━━━━━━━━━━━━━━━━━
2. SEÇÕES (cada uma um SVG em assets/)
━━━━━━━━━━━━━━━━━━━━━━━━━━
a) header.svg — Nome em pixel art
   - "ANTONIO" grande, montado com blocos azuis (fonte bitmap 5x7 desenhada em código), com animação de os blocos "acenderem" da esquerda para a direita e um leve brilho pulsando.
   - Abaixo, em mono: "Full Stack Developer · foco em Front-end · Paraíba, Brasil" e um cursor piscando.
   - Opcional: um retrato em pixel art à esquerda, gerado a partir da minha foto (vou colocar em assets/foto.jpg). Converta para 48x48 blocos em tons de azul (duotone #0b1220 → #60a5fa). Se a foto não existir, gere só o nome.

b) about.svg — "■ about  git log --graph"
   - Uma linha do tempo vertical azul com commits (hash curto em #64748b, "(HEAD → main)" em azul claro no primeiro). Cada linha aparece digitando, em sequência:
     • (HEAD → main) portfólio novo no ar, com React, TypeScript e foco em UI/UX
     • construindo o CIDUP em equipe: plataforma de denúncias urbanas
     • desenvolvi o site e o painel do Grupo Klér Carvalho
     • criando convites digitais interativos com animações
     • formado em Análise e Desenvolvimento de Sistemas (UNIFIP)
     • init: desenvolvedor full stack, Paraíba
   - À direita de cada linha, a data relativa em cinza (ex.: "dez 2026", "2026", "2024").

c) stack.svg — "■ stack  ls ~/stack | wc -l  N"
   - Grade de tiles (cards pequenos escuros com borda azul fina) com o ícone e o nome de cada tecnologia, aparecendo em cascata. Ícones: use os SVGs oficiais do Simple Icons (pacote npm simple-icons), embutidos no SVG final, cada um na cor da marca (no hover não funciona no GitHub, então use a cor original direto).
   - Ordem (front-end primeiro): TypeScript, JavaScript, React, Next.js, Tailwind CSS, Vite, HTML5, CSS3, Figma, Node.js, Django, PostgreSQL, Supabase, Docker, Redis, Git, GitHub Actions, Vercel, Linux.
   - N = quantidade de itens, calculado no script.

d) stats.svg — "■ stats"
   - Gráfico de barras em blocos azuis empilhados, que sobem animando: commits (ano), PRs, issues, stars, repos. O número fica em cima de cada barra.

e) languages.svg — "■ languages"
   - Grade 10x10 de quadradinhos (waffle chart) preenchida em tons de azul conforme a porcentagem de cada linguagem nos meus repositórios, com legenda à direita (nome + %).

f) streak.svg — "■ streak"
   - Calendário de contribuições do último ano (semanas x dias, Jan–Dez, Seg/Qua/Sex) com 5 tons de azul (#0d1626 → #1e3a8a → #2563eb → #60a5fa → #bfdbfe), onde os quadrados acendem em onda.
   - À direita: total de contribuições no ano, sequência atual e maior sequência (com datas).

g) projects.svg — "■ projects  gh repo list --pinned"
   - Cards em 2 colunas: nome do repositório em azul claro + selo "Public", descrição curta e linguagens/tecnologias em chips. Projetos:
     • antonio-portfolio — "Meu portfólio: React, TypeScript, PT/EN e tema claro/escuro." (TypeScript, React, Tailwind, Vite)
     • cidup — "Plataforma para registrar e acompanhar denúncias urbanas (em equipe)." (TypeScript, React, Supabase, PostgreSQL)
     • convite-borboleta / convite-marvel — "Convites digitais interativos com animações e confirmação pelo WhatsApp." (React, TypeScript, Framer Motion)
     • (deixe um 4º slot configurável no topo do script)

h) links.svg — botões em linha: Portfólio, LinkedIn, GitHub, E-mail (ícone + nome, borda azul). No README, cada botão é uma imagem separada envolvida em link:
     Portfólio: https://antoniof-portfolio.vercel.app
     LinkedIn: https://www.linkedin.com/in/antonioanf
     E-mail: mailto:antonioangelo2703@gmail.com

i) push.svg — rodapé
   - "$ git push origin main", depois "Writing objects: 100% (X/X), done." com uma barra de progresso em blocos azuis que enche em loop.

━━━━━━━━━━━━━━━━━━━━━━━━━━
3. DADOS (scripts/gerar.mjs)
━━━━━━━━━━━━━━━━━━━━━━━━━━
- Use a API GraphQL do GitHub (contributionsCollection, repositories, languages, pullRequests, issues, stargazers) com o token em process.env.GH_TOKEN.
- Tudo configurável num objeto no topo do arquivo: usuário, textos do about, lista da stack, projetos e links.
- Se não houver token (rodando local sem configurar), gere com dados de exemplo e avise no console.
- Escreva os SVGs em assets/.

━━━━━━━━━━━━━━━━━━━━━━━━━━
4. GITHUB ACTION (.github/workflows/atualizar.yml)
━━━━━━━━━━━━━━━━━━━━━━━━━━
- Roda todo dia às 06:00 UTC, em push na main e manualmente (workflow_dispatch).
- Instala Node 20, roda `node scripts/gerar.mjs` com GH_TOKEN vindo de secrets.GH_TOKEN e faz commit dos SVGs só se houver mudança.
- Permissions: contents: write.

━━━━━━━━━━━━━━━━━━━━━━━━━━
5. README.md
━━━━━━━━━━━━━━━━━━━━━━━━━━
- Só imagens centralizadas, nesta ordem: header, about, stack, stats + languages (lado a lado em telas grandes), streak, projects (cada card de projeto clicável para o repositório), links e push.
- Use <picture> com a mesma imagem (o tema é sempre escuro) e alt text descritivo em cada imagem, para acessibilidade.

━━━━━━━━━━━━━━━━━━━━━━━━━━
6. NO FIM
━━━━━━━━━━━━━━━━━━━━━━━━━━
- Rode o script localmente e me mostre os SVGs gerados (abra num navegador para eu ver as animações).
- Me passe o passo a passo para: criar o repositório antonioanf/antonioanf no GitHub, criar o token (Personal Access Token com permissão read:user e repo de leitura) e salvar como secret GH_TOKEN, e fazer o primeiro push.
- Não faça push sozinho.
