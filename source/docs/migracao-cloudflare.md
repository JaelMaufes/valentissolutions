# Migração do sovalentis.com — GitHub Pages → Cloudflare Pages

Decidida em novembro de 2026 e preparada em 26/12/2026. **Nada aqui autoriza trocar
DNS ou produção sem o dono**: este arquivo é o roteiro resumido; o inventário completo
com evidência fica fora do repo, com o dono.

Motivo: o GitHub Pages não serve o `_headers` (CSP completa, HSTS, nosniff existem no
código e não chegam ao ar) e não roda a isca de rota de `source/functions/`
(desligada; contrato em `source/docs/seguranca.md`). No Cloudflare Pages os dois
passam a valer.

## O ponto central

A canonical é o apex (`https://sovalentis.com`). Pages só aceita apex com o domínio
como **zona Cloudflare na mesma conta** — ou seja, os nameservers saem do Wix e a zona
inteira é replicada na Cloudflare antes da troca (e-mail ImprovMX/Resend, subdomínios
`anive`/`painel`/`c`/`send`, TXT de verificação). A troca de nameservers, com a
réplica exata, não muda nada do que responde; o rollback é voltar os nameservers pro
Wix, cuja zona fica intacta.

## Projeto Pages (valores exatos)

| Campo | Valor |
| --- | --- |
| Nome | `sovalentis-site` (`valentissolutions` já é o projeto dos cartões) |
| Production branch | `main` |
| Root directory | `source` (é onde `functions/` é descoberto) |
| Build command | `pnpm install --frozen-lockfile && pnpm build` |
| Build output directory | `dist/public` |
| Variáveis | `NODE_VERSION=22`; `VITE_STATIC_FORMS_API_KEY` (mesmo valor do StaticForms; sem ela o formulário morre em silêncio) |
| Isca | não cadastrar `HONEYTOKEN_HMAC_SITE`/`SUPABASE_URL` na migração: sem as variáveis a isca continua desligada (falha fechada), mesmo com o `MAPA_ISCAS` já trazendo um único caminho (`/.env`); ativação só depois, pelo passo a passo de `source/docs/seguranca.md` |
| Custom domain | `sovalentis.com`, só depois da zona ativa |
| www | Bulk Redirect `www → apex` 301 + A `www` `192.0.2.1` Proxied. Não anexar www como custom domain e não usar `_redirects` pra domínio (regra com hostname é ignorada) |

Na zona, `anive`/`painel`/`c`/`send` ficam CNAME **DNS only** como hoje; MX/SPF/DKIM/
DMARC/TXT copiados valor por valor. HSTS só pelo `_headers` (sem includeSubDomains,
sem preload). O preview `*.pages.dev` já sai com noindex pelo `_headers`.

Não precisa de SPA fallback: cada rota é um `<rota>.html` pré-renderizado e o
`404.html` cobre o resto, igual ao GitHub Pages. Não adicionar `/* → /index.html`.

## Ordem segura

1. Conferir a lista completa de DNS no Wix; baixar TTL dos registros pra 300
   (pelo menos 1h antes; ideal 24h).
2. Criar a zona na Cloudflare e replicar registro a registro. Não trocar NS ainda.
3. Criar o projeto Pages com os valores acima; conferir o preview inteiro
   (rotas, cabeçalhos, noindex, 404, rotas-isca 404, Aproxima, legais, cartão).
   Formulário pode ser recusado no preview (domínio autorizado é o apex):
   validar de verdade depois da virada.
4. Congelar merge na main durante a virada.
5. Trocar os nameservers no registrador; esperar a zona Active; testar site,
   subdomínios e e-mail (receber e enviar) — ainda tudo como antes.
6. Anexar o apex ao projeto Pages; criar o Bulk Redirect do www.
7. Validar no domínio real: cabeçalhos, CSP sem erro no console, formulário com
   lead de teste, WhatsApp, Aproxima, cartão em `c.` com imagens do apex, legais,
   `security.txt`, robots/sitemap, www 301 preservando caminho/query, Search
   Console e conversões do Ads.
8. Observar 7 dias com o GitHub Pages de pé. Só então: PR de limpeza (sai
   `deploy-pages.yml` e `client/public/CNAME`), desligar o GitHub Pages e, por
   último, tornar o repo privado — confirmando antes o acesso do app GitHub da
   Cloudflare e com um deploy de teste depois de privatizar.

## Rollback

- Antes do NS: abortar é não fazer nada.
- Depois do NS, antes do apex no Pages: voltar os nameservers pro Wix.
- Depois do apex no Pages: remover o custom domain, restaurar apex A ×4 do GitHub
  Pages (185.199.108–111.153, DNS only) e www CNAME `jaelmaufes.github.io`, apagar
  o Bulk Redirect. O GitHub Pages segue com o mesmo commit enquanto o passo 8 não
  acontecer.
