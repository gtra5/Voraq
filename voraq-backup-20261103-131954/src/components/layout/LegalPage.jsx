import { Link } from 'react-router-dom';
import PageContainer from './PageContainer';
import Seo from '../Seo';
import RevealOnScroll from '../motion/RevealOnScroll';
import { buttonClasses } from '../ui/buttonStyles';

// Shared shell for long-form legal copy (Privacy, Terms): display-type hero,
// sticky "on this page" index on desktop, and numbered sections.
const LegalPage = ({ seoTitle, seoDescription, titleTop, titleAccent, updated, intro, sections }) => (
  <PageContainer>
    <Seo title={seoTitle} description={seoDescription} />

    <section className="mx-auto max-w-7xl px-6 pt-16 pb-12 sm:px-8 md:pt-24 md:pb-16 lg:px-10" aria-labelledby="legal-title">
      <RevealOnScroll>
        <p className="mb-5 text-sm font-semibold tracking-[0.14em] text-brand-ink uppercase">Legal</p>
        <h1 id="legal-title" className="font-display text-[2.5rem] leading-[0.98] tracking-[-0.04em] text-ink sm:text-6xl md:text-7xl">
          {titleTop}
          <br />
          <span className="text-brand-ink">{titleAccent}</span>
        </h1>
        <p className="mt-7 max-w-2xl text-base leading-7 text-ink-2 sm:text-lg sm:leading-8">{intro}</p>
        <p className="mt-4 text-sm text-ink-3">Last updated: {updated}</p>
      </RevealOnScroll>
    </section>

    <section className="border-y border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:px-8 md:py-20 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 lg:px-10">
        <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-4 text-sm font-semibold tracking-[0.14em] text-ink-3 uppercase">On this page</p>
          <ol className="flex flex-col gap-1 text-[0.9375rem]">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex gap-3 rounded-lg px-3 py-2 text-ink-2 transition-colors hover:bg-sunken hover:text-ink">
                  <span className="w-5 shrink-0 text-ink-3 tabular-nums">{i + 1}.</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="max-w-3xl">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-28 border-t border-line py-9 first:border-t-0 first:pt-0 last:pb-0">
              <h2 className="text-2xl tracking-[-0.02em] text-ink">
                <span className="mr-3 text-brand-ink tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                {s.title}
              </h2>
              <div className="mt-4 text-base leading-8 text-ink-2">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-6 py-16 sm:px-8 md:py-24 lg:px-10">
      <RevealOnScroll>
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-navy p-8 text-white sm:p-10 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-3xl leading-none tracking-[-0.04em] sm:text-4xl">
              Still have <span className="text-lime">questions?</span>
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 text-white/70">Reach out and we'll help you understand how this applies to you.</p>
          </div>
          <Link to="/contact" className={buttonClasses({ variant: 'lime', size: 'lg', className: 'w-full md:w-auto' })}>Contact us</Link>
        </div>
      </RevealOnScroll>
    </section>
  </PageContainer>
);

export default LegalPage;
