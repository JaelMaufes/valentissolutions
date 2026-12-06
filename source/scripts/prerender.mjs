// Gera um index.html por página do site (dist/public/<rota>/index.html), cada um com o próprio título,
// descrição, endereço canônico, dados estruturados e o conteúdo já no HTML; gera também o 404.html e o sitemap.xml.
// Roda depois do `vite build` e do `vite build --ssr` (ver "build" no package.json).
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLICO = join(RAIZ, "dist/public");
const SSR = join(RAIZ, "dist/ssr/entry-server.js");
const SITE = "https://sovalentis.com";

const { render, rotas, naoEncontrada, dadosDa } = await import(pathToFileURL(SSR).href);
const modelo = readFileSync(join(PUBLICO, "index.html"), "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function trocar(html, padrao, novo, nome) {
  if (!padrao.test(html)) throw new Error(`prerender: não achei ${nome} no index.html`);
  return html.replace(padrao, novo);
}

function pagina(rota) {
  const url = SITE + (rota.caminho === "/" ? "/" : rota.caminho);
  let h = modelo;
  h = trocar(h, /<title>[\s\S]*?<\/title>/, `<title>${esc(rota.titulo)}</title>`, "title");
  h = trocar(h, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(rota.descricao)}" />`, "description");
  h = trocar(h, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(rota.titulo)}" />`, "og:title");
  h = trocar(h, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(rota.descricao)}" />`, "og:description");
  h = trocar(h, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`, "og:url");
  const robots = rota.semIndice ? `<meta name="robots" content="noindex" />${rota.redirecionar ? `<meta http-equiv="refresh" content="0; url=${rota.redirecionar}" />` : ""}` : `<link rel="canonical" href="${url}" />`;
  h = trocar(h, /<link rel="canonical" href="[^"]*" \/>/, robots, "canonical");
  const ld = dadosDa(rota).map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, "\\u003c")}</script>`).join("\n    ");
  h = trocar(h, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, ld, "dados estruturados");
  h = trocar(h, /<div id="root"><\/div>/, `<div id="root">${render(rota.caminho)}</div>`, "root");
  return h;
}

const geradas = [];
for (const rota of rotas) {
  // GitHub Pages serve /trafego-pago a partir de trafego-pago.html sem redirecionar (com pasta, redirecionaria para /trafego-pago/).
  const destino = rota.caminho === "/" ? join(PUBLICO, "index.html") : join(PUBLICO, `${rota.caminho.slice(1)}.html`);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, pagina(rota));
  geradas.push(rota.caminho);
}
// Endereço antigo com barra no fim (/trafego-pago/, de antes da pré-renderização): o 404 manda para o endereço sem a barra.
const semBarra = `<script>(function(){var p=location.pathname;if(p.length>1&&p.slice(-1)==="/"){location.replace(p.replace(/[/]+$/,"")+location.search+location.hash);}})();</script>`;
writeFileSync(join(PUBLICO, "404.html"), pagina(naoEncontrada).replace("</head>", `    ${semBarra}\n  </head>`));

const hoje = new Date().toISOString().slice(0, 10);
const noMapa = rotas.filter((r) => !r.semIndice);
writeFileSync(join(PUBLICO, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${noMapa.map((r) => `  <url><loc>${SITE}${r.caminho === "/" ? "/" : r.caminho}</loc><lastmod>${hoje}</lastmod></url>`).join("\n")}\n</urlset>\n`);
rmSync(join(RAIZ, "dist/ssr"), { recursive: true, force: true });
console.log(`Pré-renderização: ${geradas.length} páginas + 404.html; sitemap com ${noMapa.length} endereços.`);
