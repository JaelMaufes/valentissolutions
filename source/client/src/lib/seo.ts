/* Título, descrição e dados estruturados de cada página do site (fonte única).
   Usado na pré-renderização (scripts/prerender.mjs gera um index.html por página, com o conteúdo já no HTML)
   e na navegação dentro do site (useSeo em App.tsx). Página nova: rota em App.tsx + entrada aqui. */
import { EMPRESA } from "./empresa";

export const SITE = "https://sovalentis.com";
const ORG_ID = `${SITE}/#organizacao`;

type Pergunta = { q: string; a: string };
export type Rota = {
  caminho: string;
  titulo: string;
  descricao: string;
  /** fora do mapa do site e com noindex (ex.: redirecionamento antigo) */
  semIndice?: boolean;
  /** endereço antigo: o HTML manda para outro (meta refresh), além do redirecionamento do app */
  redirecionar?: string;
  dados?: object[];
  /** perguntas frequentes da página, para o FAQPage */
  faq?: Pergunta[];
};

const endereco = { "@type": "PostalAddress", streetAddress: "Rua das Estrelas, 168, Jardim Universal", addressLocality: "Sarandi", addressRegion: "PR", postalCode: "87114-450", addressCountry: "BR" };
const regiao = ["Maringá", "Sarandi", "Paiçandu", "Marialva", "Mandaguari", "Mandaguaçu"].map((name) => ({ "@type": "City", name }));

export const ORGANIZACAO = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": ORG_ID,
  name: EMPRESA.nomeFantasia,
  legalName: EMPRESA.razaoSocial,
  taxID: EMPRESA.cnpj,
  url: `${SITE}/`,
  logo: `${SITE}/assets/marca/valentis-solutions-icone-escuro-512.png`,
  image: `${SITE}/assets/marca/og-valentis-solutions.png`,
  email: EMPRESA.email,
  telephone: "+55-44-3112-4446",
  address: endereco,
  areaServed: [...regiao, { "@type": "Country", name: "Brasil" }],
  contactPoint: [{ "@type": "ContactPoint", contactType: "sales", telephone: "+55-44-3112-4446", email: EMPRESA.email, areaServed: "BR", availableLanguage: "Portuguese" }],
  brand: [{ "@type": "Brand", name: "Sistema Anive" }, { "@type": "Brand", name: "Anive Box" }, { "@type": "Brand", name: "Anive Imob" }, { "@type": "Brand", name: "Anive OSC" }, { "@type": "Brand", name: "Aproxima" }],
  sameAs: ["https://anive.sovalentis.com/"],
};

const servico = (nome: string, descricao: string, caminho: string, tipo: string) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name: nome,
  serviceType: tipo,
  description: descricao,
  url: `${SITE}${caminho}`,
  provider: { "@id": ORG_ID },
  areaServed: [...regiao, { "@type": "Country", name: "Brasil" }],
});

export const ROTAS: Rota[] = [
  {
    caminho: "/",
    titulo: "Valentis Solutions: Sistema Anive para boxes, imobiliárias e OSCs",
    descricao: "Sistema Anive por Valentis Solutions: gestão por assinatura para boxes de CrossFit e HYROX e Pilates, imobiliárias e organizações sociais (OSC). Demo de 30 min, garantia de 7 dias e Programa Fundador até 31/01/2027. Maringá e Sarandi (PR), todo o Brasil.",
    dados: [{ "@context": "https://schema.org", "@type": "WebSite", name: "Valentis Solutions", url: `${SITE}/`, inLanguage: "pt-BR", publisher: { "@id": ORG_ID } }],
  },
  {
    caminho: "/trafego-pago",
    titulo: "Gestão de tráfego pago no Google e na Meta | Valentis Solutions",
    descricao: "Anúncios no Google Ads e na Meta (Instagram e Facebook) que trazem clientes, não só cliques. Diagnóstico gratuito. Base em Maringá, gestão 100% online para o Brasil.",
    dados: [servico("Gestão de tráfego pago", "Planejamento, criação e otimização de campanhas no Google Ads e na Meta Ads, com relatório de resultados.", "/trafego-pago", "Gestão de tráfego pago")],
  },
  {
    caminho: "/servicos",
    titulo: "Serviços de marketing e tecnologia | Valentis Solutions",
    descricao: "Do anúncio à operação: tráfego pago, páginas que convertem, organização comercial e sistemas para pequenos negócios. Escolha o que destrava o próximo passo.",
  },
  {
    caminho: "/sistemas",
    titulo: "Sistemas sob medida para pequenas empresas | Valentis Solutions",
    descricao: "Estoque, agenda, vendas, cobrança, financeiro e CRM feitos para a sua operação, quando um sistema pronto não serve. Escopo claro e evolução por etapas.",
    dados: [servico("Desenvolvimento de sistemas sob medida", "Sistemas web feitos para a operação de cada empresa: estoque, agenda, vendas, cobrança, financeiro e CRM.", "/sistemas", "Desenvolvimento de software")],
  },
  {
    caminho: "/planos",
    titulo: "Planos de gestão de tráfego pago | Valentis Solutions",
    descricao: "Planos Validar, Crescer e Escalar para Google Ads e Meta Ads, com número de campanhas, frequência de otimização e relatório. Proposta fechada após o diagnóstico.",
  },
  {
    caminho: "/sobre",
    titulo: "Sobre a Valentis Solutions | Maringá e Sarandi, PR",
    descricao: "A Valentis Solutions é a criadora do Sistema Anive, para boxes, imobiliárias e organizações sociais (OSC), e assina o produto e o suporte. Sede em Sarandi, PR.",
  },
  {
    caminho: "/aproxima",
    titulo: "Aproxima: cartão de visita NFC e placa por aproximação",
    descricao: "Seu contato no celular do cliente com um toque: adesivo NFC, página de contato e placa de entrada com QR code. Pagamento único, sem mensalidade. Envio para todo o Brasil.",
  },
  {
    caminho: "/maringa-e-regiao",
    titulo: "Marketing digital e sistemas em Maringá e Sarandi | Valentis Solutions",
    descricao: "Sistema Anive para boxes, imobiliárias e OSCs, tráfego pago, sistemas sob medida e cartão NFC em Maringá, Sarandi, Paiçandu, Marialva e região. Fale pelo (44) 3112-4446.",
  },
  {
    caminho: "/privacidade",
    titulo: "Política de Privacidade | Valentis Solutions",
    descricao: "Como a Valentis Solutions e o Sistema Anive tratam dados pessoais, inclusive WhatsApp e inteligência artificial, de acordo com a LGPD.",
  },
  {
    caminho: "/exclusao-de-dados",
    titulo: "Exclusão de dados | Valentis Solutions",
    descricao: "Como pedir a exclusão dos seus dados pessoais na Valentis Solutions e no Sistema Anive, prazos de resposta e dados que podem ser mantidos por obrigação legal.",
  },
  {
    caminho: "/termos",
    titulo: "Termos de Uso do site | Valentis Solutions",
    descricao: "Condições de uso do site sovalentis.com e do relacionamento com a Valentis Solutions.",
  },
  {
    caminho: "/diagnostico",
    titulo: "Diagnóstico gratuito de tráfego pago | Valentis Solutions",
    descricao: "Cinco perguntas, menos de dois minutos: uma hipótese de gargalo e o ponto de partida mais coerente para os seus anúncios.",
    semIndice: true,
    redirecionar: "/trafego-pago#diagnostico",
  },
];

export const NAO_ENCONTRADA: Rota = { caminho: "/404", titulo: "Página não encontrada | Valentis Solutions", descricao: "A página procurada não existe ou mudou de endereço.", semIndice: true };

export const rotaDe = (caminho: string): Rota => ROTAS.find((r) => r.caminho === (caminho.replace(/\/+$/, "") || "/")) ?? NAO_ENCONTRADA;

/** Dados estruturados da página (empresa em todas, mais os da página, migalhas e perguntas frequentes). */
export function dadosDa(rota: Rota): object[] {
  const lista: object[] = [ORGANIZACAO, ...(rota.dados ?? [])];
  if (rota.caminho !== "/" && !rota.semIndice) {
    lista.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: rota.titulo.split(/ [|:] /)[0], item: `${SITE}${rota.caminho}` },
    ] });
  }
  if (rota.faq?.length) lista.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: rota.faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return lista;
}
