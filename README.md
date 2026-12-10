# Site FlowFive

Site estático (HTML + CSS + JS puro, sem build). Todos os caminhos são relativos.

## Publicar no GitHub Pages
1. Crie um repositório no GitHub e suba o conteúdo desta pasta na raiz (`index.html`, `style.css`, `main.js`, `assets/`, `favicon.png`, `apple-touch-icon.png`, `og-image.png`). A pasta `_shots/` pode ficar de fora.
2. No repositório: Settings > Pages > Source: "Deploy from a branch" > branch `main`, pasta `/ (root)` > Save.
3. Em 1 a 2 minutos o site abre em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.
4. Domínio próprio: em Settings > Pages > Custom domain, informe o domínio e aponte o DNS conforme o GitHub mostrar.

## Depois de publicar
- Em `index.html`, troque `og-image.png` (meta `og:image` e `twitter:image`) pela URL completa, por exemplo `https://seudominio.com.br/og-image.png`. Redes sociais pedem URL absoluta pra mostrar a prévia.
- Opcional: adicione `"url"` no JSON-LD com o endereço final.

## Editar
- WhatsApp: procure `wa.me/5549984154627` em `index.html`.
- Cores e tipografia: variáveis no topo de `style.css`.
