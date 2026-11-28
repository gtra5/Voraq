// Page title block used at the top of every app screen.
const PageHeader = ({ title, description, actions, children }) => (
  <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <h1 className="text-[1.625rem] leading-[1.15] tracking-[-0.02em] text-ink sm:text-[2rem]">{title}</h1>
      {description && <p className="mt-2.5 max-w-2xl text-[0.9375rem] text-ink-2">{description}</p>}
      {children}
    </div>
    {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
  </header>
);

export default PageHeader;
