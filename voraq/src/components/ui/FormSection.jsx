import { useId } from 'react';

// Settings-style form section: the label and its explanation sit in a narrow
// left column, the fields on the right, each section under a ruled top edge.
const FormSection = ({ title, description, children }) => {
  const id = useId();
  return (
    <section aria-labelledby={id} className="grid min-w-0 gap-x-12 gap-y-5 border-t border-line-strong pt-7 pb-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="min-w-0">
        <h2 id={id} className="text-[0.9375rem] font-semibold text-ink">{title}</h2>
        {description && <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink-3">{description}</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </section>
  );
};

export default FormSection;
