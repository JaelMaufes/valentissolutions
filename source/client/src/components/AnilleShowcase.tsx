import { ArrowRight, Check } from "lucide-react";
import { whatsappUrl } from "@/lib/leadIntegration";

/* Apresentação do Sistema Anive no site da Valentis Solutions, na identidade visual
   da marca Anive (canvas "Logo Anive"): noite #061029, símbolo cubo-A, Outfit nos
   títulos e o descritor em Noto Serif. Telas com dados fictícios (Studio Exemplo). */
export const ANILLE_URL = "https://anive.sovalentis.com";
// Anive para empresas de serviço (05/12: o Início do portal passou a apresentar todas as edições)
export const ANIVE_SERVICOS_URL = "https://anive.sovalentis.com/servicos/";
export const ANIVE_BOX_URL = "https://anive.sovalentis.com/box/";
// Venda assistida: o CTA é a demo de 30 min por vídeo no WhatsApp, com a nossa
// equipe compartilhando a tela. O site agenda a demo; não abre acesso.
export const ANIVE_DEMO_URL = whatsappUrl("Olá! Quero agendar uma demo de 30 min do Sistema Anive por vídeo no WhatsApp.");
export const ANIVE_IMOB_URL = "https://anive.sovalentis.com/imob/";
export const ANIVE_ESCOLA_URL = "https://anive.sovalentis.com/escola/";
export const ANIVE_VISTORIA_URL = "https://anive.sovalentis.com/vistoria/";

const destaques = [
  "Demo de 30 min com a nossa equipe, por vídeo no WhatsApp",
  "Garantia de 7 dias, com reembolso total",
  "Implantação sozinho ou com a nossa equipe",
  "No computador e no celular",
];

const modulos = ["Leads e funil", "Contratos e cobranças", "Nota fiscal de serviço", "Contas a pagar e fluxo de caixa", "Orçamentos, OS e agenda", "Projetos e lucro por cliente"];

export default function AnilleShowcase({ id = "anille", compacto = false }: { id?: string; compacto?: boolean }) {
  return (
    <section id={id} className={`anille-vitrine ${compacto ? "anille-vitrine-compacta" : ""}`} aria-labelledby={`${id}-titulo`}>
      <div className="container anille-grid">
        <div className="anille-texto">
          <img className="anille-logo" src="/assets/anive/anive-logo-branco.svg" width="808" height="280" alt="Anive" />
          <p className="anille-descritor">Um produto Valentis Solutions</p>
          <h2 id={`${id}-titulo`} className="anille-titulo">Do funil ao lucro, num só lugar.</h2>
          <p className="anille-copy">
            O Sistema Anive é a nossa plataforma de gestão por assinatura para empresas de serviço de 1 a 15 pessoas. Liga a venda, a entrega e o dinheiro, e mostra o lucro de cada cliente.
          </p>
          <ul className="anille-modulos" aria-label="O que vem no Anive">
            {modulos.map(m => <li key={m}>{m}</li>)}
          </ul>
          <div className="anille-acoes">
            <a className="anille-btn anille-btn-pri" href={ANILLE_URL}>Conhecer o Anive <ArrowRight size={17} /></a>
            <a className="anille-btn anille-btn-sec" href={ANIVE_DEMO_URL} target="_blank" rel="noopener noreferrer">Agendar demo de 30 min</a>
          </div>
          <ul className="anille-destaques">
            {destaques.map(d => <li key={d}><Check size={15} />{d}</li>)}
          </ul>
          <p className="anive-edicoes-titulo">Edições do Anive por nicho</p>
          <a className="anive-box-faixa" href={ANIVE_BOX_URL}>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-box-branco.svg" width="1219" height="280" alt="Anive Box" /><span>para boxes, academias e estúdios: aulas e check-in, app do aluno, cronômetro na TV, venda no balcão com o Anive Pay e cobrança recorrente.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-imob-faixa" href={ANIVE_IMOB_URL}>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-imob-branco.svg" width="1240" height="280" alt="Anive Imob" /><span>para imobiliárias e corretores: cobrança do aluguel, repasse por Pix, seguro incêndio, notas do mês, vendas e comissões.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-escola-faixa" href={ANIVE_ESCOLA_URL}>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-escola-branco.svg" width="1530" height="280" alt="Anive Escola" /><span>para escolas, bandas e projetos sociais: chamada, horário fixo com substituição de professores, documentos assinados pelo app e projetos incentivados.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-vistoria-faixa" href={ANIVE_VISTORIA_URL}>
            <span className="anive-box-selo">Novo</span>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-vistoria-branco.svg" width="1530" height="280" alt="Anive Vistoria" /><span>vistoria de imóveis com IA para imobiliárias, corretores e vistoriadores: laudo pronto no celular e o inquilino responde e assina pelo link.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
        {!compacto && (
          <figure className="anille-telas">
            <img className="anille-tela" src="/assets/anive/resultado-desk-claro.webp" width="1600" height="1000" loading="lazy" decoding="async" alt="Aba Resultado do Sistema Anive: lucro do período, recebido, custos e retorno (ROI e ROA)" />
            <img className="anille-tela-cel" src="/assets/anive/resultado-cel-claro.webp" width="780" height="1688" loading="lazy" decoding="async" alt="" aria-hidden="true" />
            <figcaption>Dados fictícios.</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}
