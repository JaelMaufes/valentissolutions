import { useEffect, useState } from "react";
import { whatsappUrl } from "@/lib/leadIntegration";

/*
 * Aproxima — cartão por aproximação (adesivo NFC + página do cliente), por Valentis Solutions.
 *
 * LINKS DE COMPRA: vêm do Catálogo do Sistema Anive (Catálogo > Aproxima > ⋯ > Criar link de compra).
 * A página lê `links_de_venda()` no Supabase do Anive (pública: só links de produção da Valentis Solutions).
 * Cada venda paga pelo link entra sozinha no Anive como cliente, contrato e cobrança paga.
 * Sem link (ou se a consulta falhar), "Comprar agora" abre o WhatsApp com o pacote escolhido.
 * Preço: vale o do catálogo quando o link existe; os valores abaixo são só o padrão enquanto carrega.
 */
const ANILLE_SUPABASE = "https://tfrfatehckwpctypdudt.supabase.co";
const ANILLE_CHAVE_PUBLICA = "sb_publishable_2-oiY_q8qgVBYhgufc5ZNA_sgD6ljBL";

export type PlanoAproxima = {
  id: "individual" | "dupla" | "equipe" | "placa" | "placa-premium" | "placa-adicional";
  catalogo: string; // nome do serviço no Catálogo do Anive
  nome: string;
  preco: number;
  resumo: string;
  itens: string[];
  destaque?: string;
};

export const APROXIMA_PLANOS: PlanoAproxima[] = [
  {
    id: "individual",
    catalogo: "Aproxima — Individual",
    nome: "Individual",
    preco: 79.9,
    resumo: "Para quem atende na rua, em visitas e eventos.",
    itens: ["1 adesivo NFC anti-metal para o celular", "Sua página com WhatsApp, serviços e links", "Botão Salvar contato e QR code", "1 ajuste grátis nos primeiros 30 dias"],
  },
  {
    id: "dupla",
    catalogo: "Aproxima — Dupla",
    nome: "Dupla",
    preco: 119.9,
    resumo: "Celular e balcão: o cliente encosta onde estiver.",
    itens: ["2 adesivos NFC (celular e balcão ou vitrine)", "Sua página com WhatsApp, serviços e links", "Botão Salvar contato e QR code", "1 ajuste grátis nos primeiros 30 dias"],
    destaque: "Celular + balcão",
  },
  {
    id: "equipe",
    catalogo: "Aproxima — Equipe",
    nome: "Equipe",
    preco: 297,
    resumo: "Para equipes de venda, imobiliárias, clínicas e lojas.",
    itens: ["5 adesivos NFC anti-metal", "5 páginas, uma por pessoa, com a marca da empresa", "Botão Salvar contato e QR code em cada página", "1 ajuste grátis por página nos primeiros 30 dias"],
  },
];

/*
 * Placa de entrada A4 (NFC + QR code, com a logomarca da empresa), para recepção, portaria e balcão.
 * Vendida SEMPRE como parte do serviço de página de contato (nota de serviço, CNAE 6201-5/02): a placa vem inclusa,
 * nunca avulsa. Preço e link de compra seguem a mesma regra dos pacotes: valem os do Catálogo do Anive quando o
 * link existe; sem link, "Comprar" abre o WhatsApp com o pedido (é o caso do Premium até haver orçamento fechado).
 * Nomes iguais aos de db/2026-12-13-aproxima-placa.sql no vs-painel.
 */
export const APROXIMA_PLACAS: PlanoAproxima[] = [
  {
    id: "placa",
    catalogo: "Aproxima — Placa de entrada A4",
    nome: "Placa de entrada",
    preco: 149.9,
    resumo: "Recepção, portaria e balcão: o cliente encosta o celular e abre a sua página.",
    itens: [
      "Placa A4 em PVC 3 mm com a sua logomarca (impressão UV)",
      "Etiqueta NFC e QR code na mesma placa",
      "Sua página com WhatsApp, serviços e links, inclusa",
      "Fixação em parede ou porta com fita dupla face inclusa",
      "Prévia da arte para você aprovar antes de produzir",
    ],
  },
  {
    id: "placa-premium",
    catalogo: "Aproxima — Placa de entrada A4 Premium",
    nome: "Placa Premium",
    preco: 229.9,
    resumo: "Acabamento de recepção corporativa, para quem quer a marca em destaque.",
    itens: [
      "Placa A4 em acrílico cristal 3 mm com impressão UV",
      "Fixação por distanciadores cromados, sem furar o visual",
      "Etiqueta NFC e QR code na mesma placa",
      "Sua página com WhatsApp, serviços e links, inclusa",
      "Prévia da arte para você aprovar antes de produzir",
    ],
    destaque: "Acabamento premium",
  },
];

/** Segunda placa na mesma página (outra porta, outra unidade), para quem já tem o Aproxima ativo. */
export const APROXIMA_PLACA_ADICIONAL: PlanoAproxima = {
  id: "placa-adicional",
  catalogo: "Aproxima — Placa adicional",
  nome: "Placa adicional",
  preco: 99.9,
  resumo: "Mais um ponto de acesso à mesma página.",
  itens: [],
};

export const APROXIMA_PLACA_PRAZO = "7 a 10 dias úteis";

export const APROXIMA_AJUSTE = 19.9;
export const APROXIMA_EXEMPLO = "https://c.sovalentis.com/valentis-solutions";

export type LinkVenda = { url: string; valor: number };
export type LinksVenda = Record<string, LinkVenda>;

export function precoBRL(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Links de compra e preços do catálogo do Anive, por nome do serviço. Vazio enquanto carrega ou se falhar. */
export function useLinksVenda(): LinksVenda {
  const [links, setLinks] = useState<LinksVenda>({});
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`${ANILLE_SUPABASE}/rest/v1/rpc/links_de_venda`, {
      method: "POST",
      headers: { apikey: ANILLE_CHAVE_PUBLICA, "Content-Type": "application/json" },
      body: "{}",
      signal: ctrl.signal,
    })
      .then(r => (r.ok ? r.json() : []))
      .then((linhas: Array<{ nome: string; valor: number | string; url: string }>) => {
        const mapa: LinksVenda = {};
        for (const l of Array.isArray(linhas) ? linhas : []) {
          if (l?.nome && typeof l.url === "string" && l.url.startsWith("https://")) mapa[l.nome] = { url: l.url, valor: Number(l.valor) };
        }
        setLinks(mapa);
      })
      .catch(() => { /* sem links: o botão abre o WhatsApp */ });
    return () => ctrl.abort();
  }, []);
  return links;
}

export function precoDe(plano: PlanoAproxima, links: LinksVenda) {
  const v = links[plano.catalogo]?.valor;
  return Number.isFinite(v) && (v as number) > 0 ? (v as number) : plano.preco;
}

export function comprarUrl(plano: PlanoAproxima, links: LinksVenda) {
  return links[plano.catalogo]?.url || whatsappUrl(`Olá! Quero comprar o Aproxima ${plano.nome} (${precoBRL(precoDe(plano, links))}).`);
}
