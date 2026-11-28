import { useState } from 'react';
import { LifeBuoy, MessageSquareText, CheckCircle2 } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import Seo from '../components/Seo';
import RevealOnScroll from '../components/motion/RevealOnScroll';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

const REASONS = [
  { icon: LifeBuoy, title: 'Support', desc: 'We are here to help with account and platform questions.' },
  { icon: MessageSquareText, title: 'Feedback', desc: 'Tell us what would make your job search better.' },
];

const EMPTY = { name: '', email: '', message: '' };

const Contact = () => {
  const [form, setForm] = useState(EMPTY);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const reset = () => { setForm(EMPTY); setSubmitted(false); };

  return (
    <PageContainer>
      <Seo title="Contact voraq" description="Get in touch with the voraq team." />

      <section className="mx-auto grid max-w-7xl gap-12 px-6 pt-16 pb-24 sm:px-8 md:pt-24 md:pb-32 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20 lg:px-10" aria-labelledby="contact-title">
        <RevealOnScroll>
          <p className="mb-5 text-sm font-semibold tracking-[0.14em] text-brand-ink uppercase">Get in touch</p>
          <h1 id="contact-title" className="font-display text-[2.5rem] leading-[0.98] tracking-[-0.04em] text-ink sm:text-6xl md:text-7xl">
            How can
            <br />
            we <span className="text-brand-ink">help?</span>
          </h1>
          <p className="mt-7 max-w-md text-base leading-7 text-ink-2 sm:text-lg sm:leading-8">
            Have a question about your account, a job listing, or using voraq? Send us a note and our team will get back to you.
          </p>

          <ul className="mt-12 flex flex-col gap-6">
            {REASONS.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink">
                  <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-ink">{title}</p>
                  <p className="mt-1 max-w-xs text-[0.9375rem] leading-6 text-ink-2">{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </RevealOnScroll>

        <RevealOnScroll direction="up" delay={0.1}>
          <div className="card p-6 sm:p-9">
            {submitted ? (
              <div className="flex flex-col items-start gap-4 py-6" role="status">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-success-soft text-success">
                  <CheckCircle2 size={24} aria-hidden="true" />
                </span>
                <h2 className="text-2xl tracking-[-0.02em] text-ink">Message received</h2>
                <p className="max-w-md leading-7 text-ink-2">Thanks for reaching out. We&apos;ll be in touch soon.</p>
                <Button variant="secondary" onClick={reset}>Send another message</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Input label="Name" name="name" placeholder="Your name" value={form.name} onChange={handleChange} autoComplete="name" required />
                  <Input label="Email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} autoComplete="email" required />
                </div>
                <div>
                  <label htmlFor="contact-message" className="field-label">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    placeholder="How can we help?"
                    value={form.message}
                    onChange={handleChange}
                    required
                    className="field"
                  />
                </div>
                <Button type="submit" size="lg" className="w-full sm:w-auto sm:self-start">Send message</Button>
              </form>
            )}
          </div>
        </RevealOnScroll>
      </section>
    </PageContainer>
  );
};

export default Contact;
