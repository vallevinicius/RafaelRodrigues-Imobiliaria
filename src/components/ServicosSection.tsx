import { Home, FileText, TrendingUp, Key, Scale, HeartHandshake } from 'lucide-react';

const SERVICOS = [
  {
    icon: Home,
    title: 'Compra e Venda',
    description: 'Assessoria completa em todas as etapas da compra ou venda do seu imóvel, do anúncio à assinatura do contrato.',
  },
  {
    icon: Key,
    title: 'Locação Residencial',
    description: 'Gerenciamos todo o processo de locação: visitas, contratos, cobranças e manutenção do imóvel.',
  },
  {
    icon: TrendingUp,
    title: 'Avaliação de Imóveis',
    description: 'Laudo técnico de mercado com análise comparativa para garantir o melhor preço na venda ou locação.',
  },
  {
    icon: FileText,
    title: 'Assessoria Documental',
    description: 'Organização e análise de escrituras, certidões, matrículas e toda a documentação necessária para a transação.',
  },
  {
    icon: Scale,
    title: 'Suporte Jurídico',
    description: 'Parceria com advogados especializados em direito imobiliário para garantir segurança em cada negociação.',
  },
  {
    icon: HeartHandshake,
    title: 'Atendimento Personalizado',
    description: 'Corretores dedicados que entendem as suas necessidades e buscam o imóvel ideal para o seu perfil.',
  },
];

export default function ServicosSection() {
  return (
    <section id="servicos" className="section bg-[var(--color-surface-2)]" aria-labelledby="servicos-heading">
      <div className="container-wide">
        <div className="max-w-2xl mb-10">
          <div className="flex items-center gap-3 mb-3">
            <span className="block h-px w-8 bg-[var(--color-primary)]" />
            <p className="text-[var(--color-primary)] uppercase tracking-[0.14em] font-bold" style={{ fontSize: 'var(--text-xs)' }}>
              Nossos serviços
            </p>
          </div>
          <h2 id="servicos-heading" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Tudo para comprar, vender ou alugar
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICOS.map(({ icon: Icon, title, description }) => (
            <article key={title} className="card p-5 hover:-translate-y-1 transition-all">
              <div className="h-10 w-10 rounded-lg bg-[var(--color-primary-light)] text-[var(--color-primary)] flex items-center justify-center mb-3">
                <Icon size={18} aria-hidden="true" />
              </div>
              <h3 className="mb-2" style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{title}</h3>
              <p className="text-[var(--color-text-muted)]" style={{ fontSize: 'var(--text-sm)' }}>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

