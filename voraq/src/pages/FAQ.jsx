import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import Seo from '../components/Seo';
import RevealOnScroll from '../components/motion/RevealOnScroll';
import { buttonClasses } from '../components/ui/buttonStyles';

const GROUPS = [
  {
    id: 'job-seekers',
    title: 'Job seekers',
    items: [
      {
        q: 'How do I get started?',
        a: <>Create an account, choose <strong className="font-semibold text-ink">Job seeker</strong>, and confirm your email with the 6-digit code we send you. Then add the professions you're interested in from your profile settings so voraq can show you relevant jobs first.</>,
      },
      {
        q: 'Where do the jobs come from?',
        a: <>Some jobs are posted directly on voraq by employers. Others are pulled in from external job sources and are marked with <em>via</em> and the name of the source.</>,
      },
      {
        q: 'How do I apply for a job?',
        a: <>Every job opens on voraq first so you can read the details. For jobs posted on voraq, you apply right there. For external jobs, we send you to the original site to finish your application.</>,
      },
      {
        q: 'Can I follow more than one profession?',
        a: <>Yes. Pick as many professions as you like in your profile settings. Your dashboard shows jobs from them by default, and you can also search for a different profession whenever you want.</>,
      },
      {
        q: 'How do I track my applications?',
        a: <>Applications you send through voraq appear under <strong className="font-semibold text-ink">My Applications</strong> with a status: In review, Reviewed, Shortlisted, Interview, Offer, Hired, Rejected or Withdrawn. Applications made on an external site are tracked there.</>,
      },
    ],
  },
  {
    id: 'employers',
    title: 'Employers',
    items: [
      {
        q: 'How do I post a job?',
        a: <>Sign up as an <strong className="font-semibold text-ink">Employer</strong>, then choose <em>Post a job</em> from your dashboard. You can edit or manage your listings at any time from <em>Manage jobs</em>.</>,
      },
      {
        q: 'How do I review applicants?',
        a: <>Each job has its own applicants page where you can read applications and update where each candidate stands, so job seekers can see their progress.</>,
      },
      {
        q: 'Can I message candidates?',
        a: <>Yes. voraq has built-in messaging, so you can start a conversation with a candidate from their profile and continue it under Messages, without sharing personal contact details first.</>,
      },
    ],
  },
  {
    id: 'account',
    title: 'Account and security',
    items: [
      {
        q: 'When do I get an emailed code?',
        a: <>We email a 6-digit code when you create an account (to confirm your email address) and when you reset a password. Signing in only needs your email and password. Codes expire after 10 minutes and are limited to a few attempts.</>,
      },
      {
        q: 'Why did I get an email when I signed in?',
        a: <>To help keep your account safe, we email you each time it is signed in to, showing the time, the device and the IP address. If it was you, you can ignore it. If it was not you, use the button in that email to reset your password. That signs out every device, so whoever it was can no longer get in.</>,
      },
      {
        q: "I didn't get my code. What now?",
        a: <>Check your spam folder first. On the verification screen you can request a new code once the countdown finishes. If you keep having trouble, <Link to="/contact" className="link">contact us</Link>.</>,
      },
      {
        q: 'I forgot my password.',
        a: <>Choose <em>Forgot password?</em> on the sign-in page. We'll email you a code so you can set a new one.</>,
      },
      {
        q: 'How is my information used?',
        a: <>We only use your information to run voraq and connect job seekers with employers. The details are in our <Link to="/privacy" className="link">Privacy Policy</Link>.</>,
      },
      {
        q: 'How do I delete my account?',
        a: <>Send us a request through the <Link to="/contact" className="link">contact page</Link> from the email on your account and we'll take care of it.</>,
      },
    ],
  },
];

const Item = ({ id, q, a, open, onToggle }) => {
  const reduce = useReducedMotion();
  return (
    <div className="border-t border-line first:border-t-0">
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-6 rounded-lg py-5 text-left text-[1.0625rem] font-semibold text-ink transition-colors hover:text-brand-ink"
        >
          {q}
          <span className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${open ? 'bg-brand text-on-brand' : 'bg-sunken text-ink-2'}`}>
            <Plus size={16} aria-hidden="true" className={`transition-transform duration-200 ${open ? 'rotate-45' : ''}`} />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-btn`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-6 text-base leading-7 text-ink-2">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FAQ = () => {
  const [openKey, setOpenKey] = useState('job-seekers-0');

  return (
    <PageContainer>
      <Seo title="FAQ" description="Answers to common questions about using voraq as a job seeker or an employer." />

      <section className="mx-auto max-w-7xl px-6 pt-16 pb-12 sm:px-8 md:pt-24 md:pb-16 lg:px-10" aria-labelledby="faq-title">
        <RevealOnScroll>
          <p className="mb-5 text-sm font-semibold tracking-[0.14em] text-brand-ink uppercase">FAQ</p>
          <h1 id="faq-title" className="font-display text-[2.5rem] leading-[0.98] tracking-[-0.04em] text-ink sm:text-6xl md:text-7xl">
            Questions,
            <br />
            <span className="text-brand-ink">answered.</span>
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-7 text-ink-2 sm:text-lg sm:leading-8">
            Everything you need to know about finding work, hiring people, and keeping your account safe on voraq.
          </p>
        </RevealOnScroll>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:px-8 md:py-20 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 lg:px-10">
          <nav aria-label="FAQ topics" className="lg:sticky lg:top-28 lg:self-start">
            <p className="mb-4 text-sm font-semibold tracking-[0.14em] text-ink-3 uppercase">Topics</p>
            <ul className="flex flex-col gap-1 text-[0.9375rem]">
              {GROUPS.map((g) => (
                <li key={g.id}>
                  <a href={`#${g.id}`} className="block rounded-lg px-3 py-2 text-ink-2 transition-colors hover:bg-sunken hover:text-ink">{g.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex max-w-3xl flex-col gap-14">
            {GROUPS.map((g) => (
              <section key={g.id} id={g.id} className="scroll-mt-28" aria-labelledby={`${g.id}-title`}>
                <h2 id={`${g.id}-title`} className="mb-2 text-2xl tracking-[-0.02em] text-ink">{g.title}</h2>
                <div>
                  {g.items.map((item, i) => {
                    const key = `${g.id}-${i}`;
                    return (
                      <Item
                        key={key}
                        id={key}
                        q={item.q}
                        a={item.a}
                        open={openKey === key}
                        onToggle={() => setOpenKey((k) => (k === key ? null : key))}
                      />
                    );
                  })}
                </div>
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
              <p className="mt-4 max-w-md text-base leading-7 text-white/70">Can't find what you're looking for? Send us a note and we'll help.</p>
            </div>
            <Link to="/contact" className={buttonClasses({ variant: 'lime', size: 'lg', className: 'w-full md:w-auto' })}>Contact us</Link>
          </div>
        </RevealOnScroll>
      </section>
    </PageContainer>
  );
};

export default FAQ;
