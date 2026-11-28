import { Link } from "react-router-dom";
import { Briefcase, Building2, Check } from "lucide-react";

import RevealOnScroll from "../components/motion/RevealOnScroll";
import JourneyPuzzle from "../components/home/JourneyPuzzle";
import ClarityLens from "../components/home/ClarityLens";
import PageContainer from "../components/layout/PageContainer";
import HeroSearch from "../components/home/Herosection";
import Seo from "../components/Seo";
import { buttonClasses } from "../components/ui/buttonStyles";

const SECTION = "relative mx-auto max-w-7xl px-6 py-24 sm:px-8 md:py-32 lg:px-10 lg:py-36";
const DISPLAY = "font-display text-[2.75rem] leading-[0.95] tracking-[-0.04em] sm:text-6xl md:text-7xl";

const PATHS = [
  {
    key: "jobseeker",
    icon: Briefcase,
    kicker: "For individuals",
    title: "Job Seeker",
    body: "Everything you need to discover the right role and keep your entire application journey organized.",
    points: ["Find jobs that match your skills", "Build your professional profile", "Track application progress visually"],
    cta: "Start as Job Seeker",
    card: "brand-piece",
    button: "inverse",
  },
  {
    key: "employer",
    icon: Building2,
    kicker: "For businesses",
    title: "Employer",
    body: "Find qualified people, manage applications, and build a hiring process that stays organized from start to finish.",
    points: ["Find qualified talent efficiently", "Post jobs and manage applications", "Streamline your hiring process"],
    cta: "Start as Employer",
    card: "bg-navy text-white ring-1 ring-white/10",
    button: "lime",
  },
];

const STEPS = [
  { step: "01", title: "Sign Up", desc: "Create your account in seconds." },
  { step: "02", title: "Build Profile", desc: "Add your skills and experience." },
  { step: "03", title: "Apply", desc: "Find and apply to opportunities." },
  { step: "04", title: "Track", desc: "Monitor your application journey." },
];

const VALUES = [
  { title: "Simple", desc: "An intuitive interface that gets you started in minutes, not hours." },
  { title: "Connected", desc: "Bring opportunities and application tracking together in one place." },
  { title: "Organized", desc: "Visual progress keeps every application and next step on your radar." },
];

const Landing = () => (
  <PageContainer showFooter>
    <Seo title="Find Jobs & Hire Top Talent" description="Voraq is a job search platform." />

    <HeroSearch />

    {/* ── Choose your path ───────────────────────────────────── */}
    <section className="relative overflow-hidden bg-sunken/60 dark:bg-surface" aria-labelledby="paths-title">
      <div className={SECTION}>
        <RevealOnScroll>
          <div className="max-w-3xl">
            <h2 id="paths-title" className={`${DISPLAY} text-ink`}>
              Choose your
              <br />
              <span className="text-brand-ink">path.</span>
            </h2>
            <p className="mt-7 max-w-xl text-base leading-7 text-ink-2 sm:text-lg sm:leading-8">
              Whether you're looking for your next opportunity or the person
              who can take your team further, Voraq gives you the tools to
              move with purpose.
            </p>
          </div>
        </RevealOnScroll>

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          {PATHS.map(({ key, icon: Icon, kicker, title, body, points, cta, card, button }, i) => (
            <RevealOnScroll key={key} direction="up" delay={0.1 * (i + 1)} className="h-full">
              <div className={`relative flex h-full flex-col overflow-hidden rounded-[2rem] p-8 sm:p-10 ${card}`}>
                <div className="mb-10 flex size-14 items-center justify-center rounded-2xl bg-current/12">
                  <Icon size={26} strokeWidth={1.8} aria-hidden="true" />
                </div>

                <h3 className="font-display text-4xl tracking-[-0.04em] sm:text-5xl">{title}</h3>
                <p className="mt-3 text-sm font-semibold tracking-[0.14em] text-current/70 uppercase">{kicker}</p>
                <p className="mt-5 max-w-md text-base leading-7 text-current/80">{body}</p>

                <ul className="mt-8 flex flex-col gap-4">
                  {points.map((p) => (
                    <li key={p} className="flex items-center gap-3">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-lime text-navy">
                        <Check size={14} strokeWidth={3} aria-hidden="true" />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-10">
                  <Link to={`/auth/signup?role=${key}`} className={buttonClasses({ variant: button, size: "lg" })}>
                    {cta}
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>

    {/* ── How it works ───────────────────────────────────────── */}
    <section id="how-it-works" className="relative overflow-hidden bg-surface scroll-mt-20 [--journey-seam:var(--surface)] dark:bg-paper dark:[--journey-seam:var(--paper)]" aria-labelledby="how-title">
      <div className={SECTION}>
        <RevealOnScroll>
          <div className="max-w-3xl">
            <h2 id="how-title" className={`${DISPLAY} text-ink`}>
              From search
              <br />
              <span className="text-brand-ink">to progress.</span>
            </h2>
            <p className="mt-7 max-w-xl text-base leading-7 text-ink-2 sm:text-lg sm:leading-8">
              Four simple steps to turn a job search into a process you can
              actually see and manage.
            </p>
          </div>
        </RevealOnScroll>

        <JourneyPuzzle steps={STEPS} />
      </div>
    </section>

    {/* ── Why Voraq ──────────────────────────────────────────── */}
    <section className="relative overflow-hidden bg-navy text-white" aria-labelledby="why-title">
      <div className={SECTION}>
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <RevealOnScroll>
            <h2 id="why-title" className={DISPLAY}>
              Built for
              <br />
              <span className="text-lime">clarity.</span>
            </h2>
            <p className="mt-7 max-w-md text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
              Less noise. Better visibility. A job search experience
              designed around what actually matters.
            </p>
          </RevealOnScroll>

          <RevealOnScroll direction="up" delay={0.1}>
            <ClarityLens />
          </RevealOnScroll>
        </div>

        <dl className="mt-20 grid gap-x-10 gap-y-10 md:grid-cols-3 lg:mt-28">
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
    <section className="relative overflow-hidden" aria-labelledby="cta-title">
      <div className="relative mx-auto max-w-5xl px-6 py-28 text-center sm:px-8 md:py-36 lg:py-40">
        <RevealOnScroll>
          <h2 id="cta-title" className={`${DISPLAY} text-ink lg:text-8xl`}>
            Ready for your
            <br />
            <span className="text-brand-ink">next move?</span>
          </h2>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-7 text-ink-2 sm:text-lg sm:leading-8">
            Start building a clearer path toward your next opportunity —
            whether you're looking for work or looking for talent.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/auth/signup?role=jobseeker" className={buttonClasses({ size: "lg", className: "w-full sm:w-auto" })}>
              Find Opportunities
            </Link>
            <Link to="/auth/signup?role=employer" className={buttonClasses({ variant: "secondary", size: "lg", className: "w-full sm:w-auto" })}>
              Hire Talent
            </Link>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  </PageContainer>
);

export default Landing;
