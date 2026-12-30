// Honeytoken de rota do sovalentis.com — Cloudflare Pages Function.
//
// Emissor do contrato canônico "evento de isca assinado" v1 (26/12/2026),
// superfície "site": POST {SUPABASE_URL}/functions/v1/honeytoken/evento,
// assinado com HMAC-SHA256 (env HONEYTOKEN_HMAC_SITE, mesmo valor do secret
// homônimo no Supabase). O token da isca nunca vem para o site; aqui só fica
// o mapa caminho-sonda -> isca_id (UUID, não é segredo).
//
// DESLIGADO por padrão, falha fechada: o mapa tem um único caminho-sonda
// (/.env) e, sem segredo, sem SUPABASE_URL válida ou sem isca_id para o
// caminho sondado, esta função só responde o 404 inocente e não faz
// nenhuma chamada externa. O mapa sozinho não liga nada. No GitHub
// Pages (publicação atual do apex) ela nem existe: Pages é estático, sem
// função de servidor. Ela só passa a rodar depois da migração para o
// Cloudflare Pages, com a raiz do projeto em source/ (functions/ fica na
// raiz do projeto Pages). Ativação passo a passo em source/docs/seguranca.md.
//
// O _routes.json (client/public/_routes.json) limita a invocação às rotas
// abaixo: o resto do site nem passa por aqui. Sem dado real, sem credencial
// falsa, sem canary de terceiro, sem hack-back: 404 inocente sempre, igual
// com a isca ligada ou desligada, e no máximo um evento assinado
// servidor→servidor por sondagem.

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

// Mapa caminho-sonda -> isca_id (UUID da isca criada em Plataforma >
// Segurança, superfície "site", rótulo "Site oficial — link interno").
// Um caminho só, de propósito: o mesmo UUID não é reaproveitado em outro
// caminho-sonda, e nenhum link público convida para ele. Os demais
// caminhos reconhecidos seguem respondendo só o 404 inocente, sem emissão.
// Continua desligado até a migração para o Cloudflare Pages e o cadastro
// de SUPABASE_URL/HONEYTOKEN_HMAC_SITE pelo dono (fora do repo).
export const MAPA_ISCAS = Object.freeze({ "/.env": "46a0e25e-bb27-41a6-a66b-22f8c14e886a" });

const TIMEOUT_MS = 2500;
const METODOS_ACEITOS = new Set(["GET", "HEAD", "POST"]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NONCE_RE = /^[A-Za-z0-9_-]{16,64}$/;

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

// Assinatura do contrato: HMAC-SHA256 em hex minúsculo de
// "{timestamp}.{nonce}.{corpo bruto}", com o segredo da superfície.
export async function assinarEvento(segredo, timestamp, nonce, corpoBruto) {
  const chave = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(segredo),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const assinatura = await crypto.subtle.sign(
    "HMAC",
    chave,
    new TextEncoder().encode(`${timestamp}.${nonce}.${corpoBruto}`),
  );
  return [...new Uint8Array(assinatura)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function urlDoEvento(supabaseUrl) {
  if (typeof supabaseUrl !== "string" || !supabaseUrl.trim()) return null;
  let url;
  try {
    url = new URL(supabaseUrl.trim());
  } catch {
    return null;
  }
  // Só a origem HTTPS do projeto Supabase: caminho/query/credencial na
  // variável é erro de cadastro e falha fechada, sem chamada externa.
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (url.pathname !== "/" && url.pathname !== "")
  ) {
    return null;
  }
  return `${url.origin}/functions/v1/honeytoken/evento`;
}

function iscaDoCaminho(mapa, caminho) {
  if (!mapa || typeof mapa !== "object") return null;
  // Chave exata primeiro; sondagem sob /wp-admin/ cai na isca de /wp-admin.
  const candidato =
    mapa[caminho] ?? (caminho.startsWith("/wp-admin/") ? mapa["/wp-admin"] : undefined);
  return typeof candidato === "string" && UUID_RE.test(candidato) ? candidato : null;
}

function paisDaBorda(request) {
  const pais = request.headers.get("cf-ipcountry") ?? request.cf?.country ?? null;
  return typeof pais === "string" && /^[A-Z]{2}$/.test(pais) ? pais : null;
}

function asnDaBorda(request) {
  const asn = request.cf?.asn;
  if (typeof asn === "number" && Number.isInteger(asn) && asn > 0) return `AS${asn}`;
  if (typeof asn === "string" && /^(AS)?\d+$/i.test(asn.trim())) {
    return `AS${asn.trim().replace(/^AS/i, "")}`;
  }
  return null;
}

// Monta e envia 1 evento do contrato, ou nada (falha fechada). As opções
// existem só para teste (mapa fictício, relógio/nonce/evento fixos, fetch
// mockado); em produção valem MAPA_ISCAS e os geradores reais.
export async function enviarEvento(context, caminho, opcoes = {}) {
  const env = context.env ?? {};
  const segredo = env.HONEYTOKEN_HMAC_SITE;
  const destino = urlDoEvento(env.SUPABASE_URL);
  const iscaId = iscaDoCaminho(opcoes.mapa ?? MAPA_ISCAS, caminho);
  if (typeof segredo !== "string" || !segredo.trim() || !destino || !iscaId) return;

  const request = context.request;
  const metodo = String(request.method ?? "").toUpperCase();
  if (!METODOS_ACEITOS.has(metodo)) return;

  const eventoId = opcoes.eventoId ?? crypto.randomUUID();
  const nonce = opcoes.nonce ?? crypto.randomUUID().replace(/-/g, "");
  if (!UUID_RE.test(eventoId) || !NONCE_RE.test(nonce)) return;
  const timestamp = String(Math.floor((opcoes.agoraMs ?? Date.now()) / 1000));

  // Corpo fechado do contrato: nenhum campo além destes, e ip/pais/asn só
  // se a borda Cloudflare já trouxer (nunca x-forwarded-for, forjável, e
  // nunca consulta a terceiro). Sem cookie, sem corpo do visitante.
  const evento = {
    versao: 1,
    evento_id: eventoId,
    superficie: "site",
    isca_id: iscaId,
    caminho: caminho.slice(0, 200),
    metodo,
  };
  const ip = request.headers.get("cf-connecting-ip")?.trim();
  if (ip) evento.ip = ip;
  const userAgent = (request.headers.get("user-agent") ?? "").slice(0, 300);
  if (userAgent) evento.user_agent = userAgent;
  const pais = paisDaBorda(request);
  if (pais) evento.pais = pais;
  const asn = asnDaBorda(request);
  if (asn) evento.asn = asn;

  const corpoBruto = JSON.stringify(evento);
  const assinatura = await assinarEvento(segredo, timestamp, nonce, corpoBruto);

  const fetchImpl = opcoes.fetchImpl ?? fetch;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    await fetchImpl(destino, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-anive-timestamp": timestamp,
        "x-anive-nonce": nonce,
        "x-anive-kid": "atual",
        "x-anive-signature": assinatura,
      },
      body: corpoBruto,
      signal: ctrl.signal,
    });
  } catch {
    // 1 tentativa só: alerta perdido não vira erro para quem sondou.
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequest(context, opcoes = {}) {
  const url = new URL(context.request.url);
  if (!ehRotaIsca(url.pathname)) return context.next();

  // caminho sem query string: só o pathname normalizado entra no evento.
  const caminho = normalizar(url.pathname);
  const envio = enviarEvento(context, caminho, opcoes).catch(() => {});
  if (typeof context.waitUntil === "function") context.waitUntil(envio);
  else await envio;
  return resposta404();
}
