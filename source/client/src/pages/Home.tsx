import { ArrowRight, Building2, Code2, Compass, Dumbbell, HeartHandshake, Layers3, MessageCircle, Sparkles, Target, TrendingUp, Workflow, Music, ScanSearch } from "lucide-react";
import { Link } from "wouter";
import { Footer, Header, CheckLine, whatsappUrl } from "@/components/MarketingLayout";
import BrandHub from "@/components/BrandHub";
import AnilleShowcase, { ANILLE_URL, ANIVE_DEMO_URL, ANIVE_SERVICOS_URL, ANIVE_BOX_URL, ANIVE_ESCOLA_URL, ANIVE_IMOB_URL, ANIVE_OSC_DEMO_URL, ANIVE_VISTORIA_URL } from "@/components/AnilleShowcase";

type Front = { eyebrow: string; title: string; description: string; href: string; icon: typeof Target; tone: string; label: string; externo?: boolean };

const fronts: Front[] = [
  {
    eyebrow: "Produto próprio · por Valentis Solutions",
    title: "Sistema Anive",
    description: "Gestão por assinatura por nicho: boxes de CrossFit e HYROX e Pilates, imobiliárias (vendas e locação) e organizações sociais (OSC), com demo de 30 min, garantia de 7 dias e Programa Fundador até 31/01/2027.",
    href: ANILLE_URL,
    externo: true,
    icon: Layers3,
    tone: "front-card-anille",
    label: "Conhecer as edições do Anive",
  },
  {
    eyebrow: "Aquisição",
    title: "Tráfego pago",
    description: "Campanhas, páginas e acompanhamento para transformar atenção local em oportunidades comerciais.",
    href: "/trafego-pago",
    icon: Target,
    tone: "front-card-blue",
    label: "Conhecer tráfego pago",
  },
  {
    eyebrow: "Operação sob medida",
    title: "Sistemas personalizados",
    description: "Quando a rotina é única: aplicações sob medida para estoque, agenda, vendas, financeiro e processos internos.",
    href: "/sistemas",
    icon: Code2,
    tone: "front-card-purple",
    label: "Conhecer sistemas sob medida",
  },
];

// Frente interna usa o roteador do site; o Anive abre o próprio portal.
function FrontCard({ href, externo, className, children }: { href: string; externo?: boolean; className: string; children: React.ReactNode }) {
  return externo ? <a href={href} className={className}>{children}</a> : <Link href={href} className={className}>{children}</Link>;
}

const process = [
  { icon: Compass, title: "Entender", text: "Mapeamos o momento, a oferta e os processos que sustentam o negócio." },
  { icon: Workflow, title: "Organizar", text: "Estruturamos a solução com escopo claro e prioridades realistas." },
  { icon: TrendingUp, title: "Evoluir", text: "Acompanhamos os sinais e indicamos o próximo avanço com transparência." },
];

export default function Home() {
  return (
    <div className="home-page min-h-screen bg-[#f7f8fc] text-[#20242e]">
      <Header />
      <main id="conteudo">
        <section className="hero-section relative overflow-hidden">
          <div className="container relative grid items-center gap-12 py-20 lg:grid-cols-[1fr_1fr] lg:py-24">
            <div className="reveal">
              <div className="eyebrow mb-6"><span className="eyebrow-dot" />Anive · um produto Valentis Solutions</div>
              <h1 className="display-title hero-title-home">Gestão por nicho para <span className="gradient-text">Box, Imob e OSC.</span></h1>
              <p className="hero-lead">A Valentis Solutions assina o Sistema Anive: cada edição fala a língua da sua operação, com demo de 30 min com a nossa equipe e garantia de 7 dias.</p>
              <p className="hero-escolha mt-8">Escolha pelo seu negócio</p>
              <nav className="hero-portas mt-3" aria-label="Escolha pelo seu tipo de negócio">
                <a className="hero-porta porta-prioritaria porta-box" href={ANIVE_BOX_URL}><Dumbbell size={20} aria-hidden="true" /><span><strong>Box, academia ou Pilates</strong><small>CrossFit, HYROX e Pilates</small></span><ArrowRight size={17} aria-hidden="true" /></a>
                <a className="hero-porta porta-prioritaria porta-imob" href={ANIVE_IMOB_URL}><Building2 size={20} aria-hidden="true" /><span><strong>Imobiliária ou corretor</strong><small>Vendas, locação e repasse</small></span><ArrowRight size={17} aria-hidden="true" /></a>
                <a className="hero-porta porta-prioritaria porta-osc" href={ANIVE_OSC_DEMO_URL} target="_blank" rel="noopener noreferrer"><HeartHandshake size={20} aria-hidden="true" /><span><strong>Organização social (OSC)</strong><small>Famílias, atendidos e prestação de contas</small></span><ArrowRight size={17} aria-hidden="true" /></a>
                <a className="hero-porta porta-secundaria porta-vistoria" href={ANIVE_VISTORIA_URL}><ScanSearch size={20} aria-hidden="true" /><span><strong>Vistoria de imóveis</strong></span><ArrowRight size={17} aria-hidden="true" /></a>
                <a className="hero-porta porta-secundaria porta-escola" href={ANIVE_ESCOLA_URL}><Music size={20} aria-hidden="true" /><span><strong>Escola ou banda</strong></span><ArrowRight size={17} aria-hidden="true" /></a>
                <a className="hero-porta porta-secundaria porta-anive" href={ANIVE_SERVICOS_URL}><Layers3 size={20} aria-hidden="true" /><span><strong>Empresa de serviço</strong></span><ArrowRight size={17} aria-hidden="true" /></a>
                <Link className="hero-porta porta-secundaria porta-trafego" href="/trafego-pago"><Target size={20} aria-hidden="true" /><span><strong>Quero mais clientes</strong></span><ArrowRight size={17} aria-hidden="true" /></Link>
              </nav>
              <p className="hero-diag mt-4">Não sabe por onde começar? <Link href="/trafego-pago#diagnostico">Faça o diagnóstico inicial</Link></p>
              
            </div>
            <div className="reveal reveal-delay-2"><BrandHub /></div>
          </div>
        </section>

        <section id="frentes" className="section-pad bg-white"><div className="container"><div className="section-intro"><div><p className="eyebrow"><span className="eyebrow-dot" />Nossas frentes</p><h2 className="section-title mt-4">Escolha o caminho<br /><span className="gradient-text">mais próximo do seu desafio.</span></h2></div><p className="section-lead">O Sistema Anive é o centro: cada edição fala a língua do nicho. Tráfego e sistemas sob medida entram quando a operação pede.</p></div><div className="fronts-grid mt-12">{fronts.map(({ icon: Icon, externo, ...front }) => <FrontCard key={front.title} href={front.href} externo={externo} className={`front-card ${front.tone}`}><div className="flex items-start justify-between"><span className="front-icon"><Icon size={21} aria-hidden="true" /></span><ArrowRight className="front-arrow" size={20} aria-hidden="true" /></div><p className="front-eyebrow">{front.eyebrow}</p><h3>{front.title}</h3><p className="front-description">{front.description}</p><span className="front-link">{front.label} <ArrowRight size={15} aria-hidden="true" /></span></FrontCard>)}</div></div></section>

        <AnilleShowcase />

        <section className="trust-strip"><div className="container grid gap-6 py-7 sm:grid-cols-3"><div><p className="trust-number">01</p><p className="trust-title">Visão de negócio</p><p className="trust-text">Tecnologia e marketing precisam servir ao processo real da empresa.</p></div><div><p className="trust-number">02</p><p className="trust-title">Soluções proporcionais</p><p className="trust-text">Começamos pelo que é necessário, sem empurrar complexidade.</p></div><div><p className="trust-number">03</p><p className="trust-title">Próximo passo claro</p><p className="trust-text">Você entende o que recomendamos, por quê e o que acontece depois.</p></div></div></section>

        <section id="processo" className="section-pad"><div className="container"><div className="section-intro"><div><p className="eyebrow"><span className="eyebrow-dot" />Como trabalhamos</p><h2 className="section-title mt-4">Clareza antes de<br /><span className="gradient-text">qualquer proposta.</span></h2></div><p className="section-lead">Nossa primeira etapa é compreender o cenário. A solução vem depois — dimensionada ao momento e à capacidade da operação.</p></div><div className="process-grid process-grid-three mt-12">{process.map(({ icon: Icon, title, text }, i) => <div className="process-card" key={title}><div className="process-index">0{i + 1}</div><div className="process-icon"><Icon size={21} /></div><h3>{title}</h3><p>{text}</p></div>)}</div></div></section>

        <section className="section-pad bg-[#f3f0fc]"><div className="container grid items-center gap-10 lg:grid-cols-[.85fr_1.15fr]"><div><p className="eyebrow"><span className="eyebrow-dot" />Quando conversar conosco</p><h2 className="section-title mt-4">Você não precisa chegar com a solução pronta.</h2><p className="section-lead mt-5">Se existe um gargalo na aquisição, no atendimento ou na organização da operação, podemos começar por uma conversa objetiva.</p><a className="button button-dark mt-8" href={whatsappUrl("Olá! Quero entender qual frente da Valentis Solutions pode fazer sentido para o meu negócio.")}>Conversar sobre meu cenário <ArrowRight size={17} /></a></div><div className="fit-grid"><div className="fit-card"><MessageCircle size={20} /><h3>Você precisa gerar mais contatos</h3><p>Estruturamos campanhas e páginas para melhorar a qualidade das oportunidades.</p></div><div className="fit-card"><Layers3 size={20} /><h3>Você perdeu o controle da operação</h3><p>Box, imobiliária ou OSC: o Anive organiza a rotina do seu nicho, da cobrança à prestação de contas. Se a rotina for única, desenhamos um sistema sob medida.</p></div><div className="fit-card"><Target size={20} /><h3>Você não sabe por onde começar</h3><p>O diagnóstico organiza o problema antes de indicar um investimento.</p></div><div className="fit-card"><Sparkles size={20} /><h3>Você quer evoluir com critério</h3><p>Decisões melhores vêm de escopo, acompanhamento e prioridades claras.</p></div></div></div></section>

        <section className="cta-section"><div className="container relative grid items-center gap-9 py-16 md:grid-cols-[1fr_auto]"><div><p className="eyebrow eyebrow-light"><span className="eyebrow-dot" />Próximo passo</p><h2 className="mt-4 max-w-2xl text-3xl font-black tracking-[-0.04em] text-white md:text-5xl">Comece entendendo o que sua empresa precisa agora.</h2><p className="mt-5 max-w-xl leading-7 text-white/70">Agende a demo de 30 min do Anive com a nossa equipe, por vídeo no WhatsApp, com garantia de 7 dias. Para anúncios, faça o diagnóstico inicial.</p></div><a className="button button-white" href={ANIVE_DEMO_URL} target="_blank" rel="noopener noreferrer">Agendar demo do Anive <ArrowRight size={17} /></a></div></section>
      </main><Footer />
    </div>
  );
}

