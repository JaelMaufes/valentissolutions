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
// OSC ainda não tem página própria no portal nem logo no kit deste site: a faixa abre a demo
// pelo WhatsApp (não inventar rota /osc/ nem redesenhar logo). Trocar pelo link do portal quando existir.
export const ANIVE_OSC_DEMO_URL = whatsappUrl("Olá! Quero agendar uma demo de 30 min do Anive OSC por vídeo no WhatsApp.");

const destaques = [
  "Demo de 30 min com a nossa equipe, por vídeo no WhatsApp",
  "Garantia de 7 dias, com reembolso total",
  "Programa Fundador até 31/01/2027: 30% de desconto na mensalidade enquanto a assinatura estiver ativa (preços na página de cada edição)",
  "Sem fidelidade no plano mensal: cancele quando quiser",
  "No computador e no celular",
];

const modulos = ["Box: aulas, check-in e app do aluno", "Imob: vendas, locação e repasse por Pix", "OSC: famílias, atendidos e prestação de contas", "Cobrança e financeiro", "Nota fiscal", "Suporte da Valentis Solutions"];

export default function AnilleShowcase({ id = "anille", compacto = false }: { id?: string; compacto?: boolean }) {
  return (
    <section id={id} className={`anille-vitrine ${compacto ? "anille-vitrine-compacta" : ""}`} aria-labelledby={`${id}-titulo`}>
      <div className="container anille-grid">
        <div className="anille-texto">
          <img className="anille-logo" src="/assets/anive/anive-logo-branco.svg" width="808" height="280" alt="Anive" />
          <p className="anille-descritor">Um produto Valentis Solutions</p>
          <h2 id={`${id}-titulo`} className="anille-titulo">Um sistema para cada operação.</h2>
          <p className="anille-copy">
            O Sistema Anive, por Valentis Solutions, é a plataforma de gestão por assinatura feita por nicho: boxes de CrossFit e HYROX e estúdios de Pilates, imobiliárias e organizações sociais (OSC), com edições também para vistoria de imóveis, escolas e empresas de serviço.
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
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-box-branco.svg" width="1219" height="280" alt="Anive Box" /><span>para boxes de CrossFit e HYROX, academias e estúdios de Pilates: aulas e check-in, app do aluno pelo link, cronômetro na TV, venda no balcão com o Anive Pay e mensalidade por link e Pix.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-imob-faixa" href={ANIVE_IMOB_URL}>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-imob-branco.svg" width="1240" height="280" alt="Anive Imob" /><span>para imobiliárias e corretores: vendas com CRM e plantão, locação com cobrança do aluguel, repasse por Pix, seguro incêndio e notas do mês. A vistoria com IA é contratada à parte.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-imob-faixa" href={ANIVE_OSC_DEMO_URL} target="_blank" rel="noopener noreferrer">
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-logo-branco.svg" width="808" height="280" alt="Anive" /><span><strong>OSC</strong> para organizações sociais: famílias e atendidos, presença, documentos e prestação de contas, sem chamar atendido de aluno. Agende a demo de 30 min.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-vistoria-faixa" href={ANIVE_VISTORIA_URL}>
            <span className="anive-box-selo">Novo</span>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-vistoria-branco.svg" width="1530" height="280" alt="Anive Vistoria" /><span>vistoria de imóveis com IA para imobiliárias, corretores e vistoriadores: laudo pronto no celular e o inquilino responde e assina pelo link.</span>
            <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="anive-box-faixa anive-escola-faixa" href={ANIVE_ESCOLA_URL}>
            <img className="anive-box-faixa-logo" src="/assets/anive/anive-escola-branco.svg" width="1530" height="280" alt="Anive Escola" /><span>para escolas de música e dança e bandas: chamada, horário fixo com substituição de professores e documentos assinados pelo app. Organização social é a edição OSC, acima.</span>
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
