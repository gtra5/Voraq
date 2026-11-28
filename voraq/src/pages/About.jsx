import { Link } from 'react-router-dom';
import PageContainer from '../components/layout/PageContainer';
import Seo from '../components/Seo';
import RevealOnScroll from '../components/motion/RevealOnScroll';
import HeroPuzzle from '../components/puzzle/HeroPuzzle';
import { buttonClasses } from '../components/ui/buttonStyles';

const SECTION = 'relative mx-auto max-w-7xl px-6 py-24 sm:px-8 md:py-32 lg:px-10 lg:py-36';
const DISPLAY = 'font-display text-[2.75rem] leading-[0.95] tracking-[-0.04em] sm:text-6xl md:text-7xl';

const PRINCIPLES = [
  { title: 'Clarity first', desc: 'Useful job details and thoughtful profiles help people make better decisions sooner.' },
  { title: 'People over paperwork', desc: 'We make the human parts of hiring easier to start and easier to continue.' },
  { title: 'Built for momentum', desc: 'From the first search to the final conversation, every step should feel purposeful.' },
];

const VALUES = [
  { title: 'Simple', desc: 'An intuitive interface that gets you started in minutes, not hours.' },
  { title: 'Connected', desc: 'Bring opportunities and application tracking together in one place.' },
  { title: 'Organized', desc: 'Visual progress keeps every application and next step on your radar.' },
];

const About = () => (
  <PageContainer>
    <Seo title="About voraq" description="Learn how voraq helps people find meaningful work and helps teams hire with confidence." />

    {/* ── Hero ───────────────────────────────────────────────── */}
    <section className="relative overflow-hidden" aria-labelledby="about-title">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 pt-16 pb-16 sm:px-8 md:pt-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:px-10 lg:pb-24">
        <RevealOnScroll className="max-w-[40rem]">
          <p className="mb-5 text-sm font-semibold tracking-[0.14em] text-brand-ink uppercase">About voraq</p>
          <h1 id="about-title" className="text-[2.5rem] leading-[0.98] tracking-[-0.04em] text-ink min-[380px]:text-[2.75rem] sm:text-[3.5rem] md:text-[4rem] xl:text-[4.5rem]">
            A clearer way to find work that <span className="text-brand-ink">fits.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-ink-2 sm:text-lg sm:leading-8">
            voraq brings job seekers and employers together around better matches, clearer conversations, and less noise in the hiring process.
          </p>
        </RevealOnScroll>

        <RevealOnScroll direction="up" delay={0.1} className="mx-auto w-full max-w-[21rem] sm:max-w-[28rem] lg:max-w-[32rem]">
          <HeroPuzzle snapped className="block h-auto w-full" />
        </RevealOnScroll>
      </div>
    </section>

    {/* ── Principles ─────────────────────────────────────────── */}
    <section className="relative overflow-hidden bg-sunken/60 dark:bg-surface" aria-labelledby="principles-title">
      <div className={SECTION}>
        <RevealOnScroll>
          <div className="max-w-3xl">
            <h2 id="principles-title" className={`${DISPLAY} text-ink`}>
              What we
              <br />
              <span className="text-brand-ink">believe.</span>
            </h2>
            <p className="mt-7 max-w-xl text-base leading-7 text-ink-2 sm:text-lg sm:leading-8">
              Good hiring should feel less like paperwork and more like progress. These three ideas shape everything we build.
            </p>
          </div>
        </RevealOnScroll>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {PRINCIPLES.map(({ title, desc }, i) => (
            <RevealOnScroll key={title} direction="up" delay={0.1 * (i + 1)} className="h-full">
              <article className="card h-full p-7 sm:p-8">
                <span className="font-display text-sm text-brand-ink tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-6 text-xl text-ink">{title}</h3>
                <p className="mt-3 leading-7 text-ink-2">{desc}</p>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>

    {/* ── Built for clarity ──────────────────────────────────── */}
    <section className="relative overflow-hidden bg-navy text-white" aria-labelledby="clarity-title">
      <div className={SECTION}>
        <RevealOnScroll>
          <h2 id="clarity-title" className={DISPLAY}>
            Built for
            <br />
            <span className="text-lime">clarity.</span>
          </h2>
          <p className="mt-7 max-w-md text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
            Less noise. Better visibility. A job search experience designed around what actually matters.
          </p>
        </RevealOnScroll>

        <dl className="mt-16 grid gap-x-10 gap-y-10 md:grid-cols-3 lg:mt-20">
          {VALUES.map((item) => (
            <div key={item.title} className="group border-t border-white/15 pt-7 transition-colors duration-300 hover:border-lime">
              <dt className="font-display text-[2rem] leading-none tracking-[-0.04em] lg:text-[2.5rem]">
                {item.title}<span className="text-lime">.</span>
              </dt>
              <dd className="mt-4 max-w-xs text-base leading-7 text-white/70">{item.desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>

    {/* ── CTA ────────────────────────────────────────────────── */}
    <section className="relative overflow-hidden" aria-labelledby="about-cta-title">
      <div className="relative mx-auto max-w-5xl px-6 py-28 text-center sm:px-8 md:py-36 lg:py-40">
        <RevealOnScroll>
          <h2 id="about-cta-title" className={`${DISPLAY} text-ink`}>
            Your next opportunity should feel
            <br />
            <span className="text-brand-ink">possible.</span>
          </h2>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-7 text-ink-2 sm:text-lg sm:leading-8">
            Whether you are looking for your next role or building your next team, voraq gives you a focused place to move forward.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/auth/signup?role=jobseeker" className={buttonClasses({ size: 'lg', className: 'w-full sm:w-auto' })}>Find Opportunities</Link>
            <Link to="/auth/signup?role=employer" className={buttonClasses({ variant: 'secondary', size: 'lg', className: 'w-full sm:w-auto' })}>Hire Talent</Link>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  </PageContainer>
);

export default About;
