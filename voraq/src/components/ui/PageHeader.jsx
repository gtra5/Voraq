import BackLink from './BackLink';

// Page title block used at the top of every app screen. `back` is either
// { to, label } for a link or { onClick, label } for history-back buttons.
const PageHeader = ({ title, description, actions, back, children }) => (
  <header className="mb-8 lg:mb-10">
    {back && <BackLink {...back} />}
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[1.625rem] leading-[1.12] tracking-[-0.035em] text-ink sm:text-[2rem]">{title}</h1>
        {description && <p className="mt-2.5 max-w-2xl text-[0.9375rem] text-ink-2">{description}</p>}
        {children}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  </header>
);

export default PageHeader;
