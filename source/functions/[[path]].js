// Honeytoken de rota do sovalentis.com — Cloudflare Pages Function.
//
// DESLIGADO por padrão: sem HONEYTOKEN_ENABLED="true" + HONEYTOKEN_ENDPOINT +
// HONEYTOKEN_HMAC_SECRET no ambiente do Cloudflare Pages, esta função só
// responde 404 nas rotas-armadilha e não faz nenhuma chamada externa.
// No GitHub Pages (publicação atual) ela nem existe: Pages é estático, sem
// função de servidor. Ela só passa a rodar depois da migração para o
// Cloudflare Pages, com a raiz do projeto em source/ (functions/ fica na
// raiz do projeto Pages). Contrato completo em source/docs/seguranca.md.
//
// O _routes.json (client/public/_routes.json) limita a invocação às rotas
// abaixo: o resto do site nem passa por aqui. Sem dado real, sem credencial
// falsa, sem canary de terceiro, sem hack-back: 404 inocente e, se ligado,
// um evento assinado servidor→servidor para o endpoint do painel.

export const ROTAS_ISCA = [
  "/.env",
  "/.env.local",
  "/.env.production",
  "/.git/config",
  "/.git/head",
  "/.aws/credentials",
  "/.ssh/id_rsa",
  "/.svn/entries",
  "/wp-login.php",
  "/wp-config.php",
  "/wp-admin",
  "/xmlrpc.php",
  "/phpinfo.php",
  "/config.php",
  "/backup.zip",
  "/backup.sql",
  "/backup.tar.gz",
  "/db.sql",
  "/dump.sql",
  "/actuator/env",
];

const COOLDOWN_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 2500;
// Dedupe best-effort em memória do isolate: rota+IP, no máximo 1 evento
// por janela. Não é garantia (isolates reciclam); o painel deduplica de novo.
const ultimosEventos = new Map();

function normalizar(pathname) {
  let caminho = pathname;
  try {
    caminho = decodeURIComponent(caminho);
  } catch {
    // caminho malformado: compara como veio
  }
  caminho = caminho.replace(/\/{2,}/g, "/").toLowerCase();
  if (caminho.length > 1 && caminho.endsWith("/")) caminho = caminho.slice(0, -1);
  return caminho;
}

export function ehRotaIsca(pathname) {
  const caminho = normalizar(pathname);
  return ROTAS_ISCA.includes(caminho) || caminho.startsWith("/wp-admin/");
}

function resposta404() {
  return new Response("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

async function assinar(segredo, texto) {
  const chave = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(segredo),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const assinatura = await crypto.subtle.sign("HMAC", chave, new TextEncoder().encode(texto));
  return [...new Uint8Array(assinatura)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function hostDoReferer(referer) {
  if (!referer) return null;
  try {
    return new URL(referer).host || null;
  } catch {
    return null;
  }
}

async function enviarEvento(context, rota) {
  const env = context.env ?? {};
  const endpoint = env.HONEYTOKEN_ENDPOINT?.trim();
  const segredo = env.HONEYTOKEN_HMAC_SECRET;
  if (env.HONEYTOKEN_ENABLED !== "true" || !endpoint || !segredo) return;

  let url;
  try {
    url = new URL(endpoint);
  } catch {
    return;
  }
  if (url.protocol !== "https:") return;

  const request = context.request;
  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    null;

  const chaveDedupe = `${rota}|${ip ?? "sem-ip"}`;
  const agora = Date.now();
  const ultimo = ultimosEventos.get(chaveDedupe);
  if (ultimo && agora - ultimo < COOLDOWN_MS) return;
  if (ultimosEventos.size > 500) {
    for (const [chave, quando] of ultimosEventos) {
      if (agora - quando >= COOLDOWN_MS) ultimosEventos.delete(chave);
    }
  }
  ultimosEventos.set(chaveDedupe, agora);

  const corpo = JSON.stringify({
    version: 1,
    type: "honeytoken.route_probe",
    surface: env.HONEYTOKEN_SURFACE?.trim() || "valentissolutions",
    route: rota,
    method: request.method,
    ts: new Date(agora).toISOString(),
    request_id: crypto.randomUUID(),
    ip,
    user_agent: (request.headers.get("user-agent") ?? "").slice(0, 256),
    referer_host: hostDoReferer(request.headers.get("referer")),
    country: request.cf?.country ?? null,
  });
  const timestamp = String(Math.floor(agora / 1000));
  const assinatura = await assinar(segredo, `${timestamp}.${corpo}`);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Anive-Event": "honeytoken.route_probe",
        "X-Anive-Timestamp": timestamp,
        "X-Anive-Signature": `sha256=${assinatura}`,
      },
      body: corpo,
      signal: ctrl.signal,
    });
  } catch {
    // 1 tentativa só: alerta perdido não vira erro para quem sondou.
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (!ehRotaIsca(url.pathname)) return context.next();

  const rota = normalizar(url.pathname);
  const envio = enviarEvento(context, rota).catch(() => {});
  if (typeof context.waitUntil === "function") context.waitUntil(envio);
  else await envio;
  return resposta404();
}
