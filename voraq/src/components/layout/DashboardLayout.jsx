import { useEffect, useState, useSyncExternalStore } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Home, Briefcase, ClipboardCheck, MessageSquare, User, LogOut, Menu, PlusSquare, X, Sparkles, Building2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from '../ui/ThemeToggle';
import Logo from '../ui/Logo';
import NotificationBell from '../notifications/NotificationBell';
import { resolveFileUrl } from '../../utils/fileUrl';

const DESKTOP_QUERY = '(min-width: 1024px)';
const subscribeDesktop = (cb) => {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener('change', cb);
  return () => mql.removeEventListener('change', cb);
};
const getDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

const buildLinks = (isEmployer, isVendor = false) => isEmployer
  ? [
      { to: '/dashboard/employer', label: 'Home', icon: Home },
      { to: '/jobs/post', label: 'Post a job', icon: PlusSquare },
      { to: '/jobs/manage', label: 'Manage jobs', icon: Briefcase },
      ...(isVendor ? [{ to: '/vendor', label: 'Vendor portal', icon: Building2 }] : []),
      { to: '/billing/pricing', label: 'Plans', icon: Sparkles },
      { to: '/profile/settings', label: 'Profile', icon: User },
      { to: '/chat', label: 'Messages', icon: MessageSquare },
    ]
  : [
      { to: '/dashboard', label: 'Home', icon: Home },
      { to: '/jobs', label: 'Browse jobs', icon: Briefcase },
      { to: '/dashboard/applications', label: 'My applications', icon: ClipboardCheck },
      { to: '/profile/settings', label: 'Profile', icon: User },
      { to: '/chat', label: 'Messages', icon: MessageSquare },
    ];

// Active: tinted row, ink label, brand-coloured icon (purple for job seekers,
// lime inside the navy employer workspace — the token scope decides).
const navLinkClass = ({ isActive }) =>
  `flex h-10 items-center gap-3 rounded-xl px-3 text-[0.9375rem] transition-colors duration-150 ${
    isActive ? 'bg-brand-soft font-semibold text-ink' : 'font-medium text-ink-2 hover:bg-sunken hover:text-ink'
  }`;

// Notifications + the app's single theme control. Rendered exactly once: in
// the sidebar on desktop, in the top bar on smaller screens.
const NavUtilities = ({ placement }) => (
  <div className="flex items-center">
    <NotificationBell placement={placement} />
    <ThemeToggle />
  </div>
);

const SidebarContent = ({ onNavigate = () => {}, utilities = null }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isEmployer = user?.role === 'employer';
  const links = buildLinks(isEmployer, Boolean(user?.isVendor));
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email?.split('@')[0] || 'User';
  const initial = (user?.firstName?.[0] || user?.email?.[0] || '?').toUpperCase();
  const role = isEmployer ? 'Employer' : 'Job seeker';

  const handleLogout = async () => { await logout(); navigate('/', { replace: true }); };

  return (
    <div className="flex h-full flex-col px-4 pt-6 pb-4">
      <div className="px-2">
        <Logo to={isEmployer ? '/dashboard/employer' : '/dashboard'} onClick={onNavigate} />
      </div>

      <nav aria-label="Main" className="mt-8 flex flex-col gap-1">
        {links.map(({ to, label, icon: IconEl }) => (
          <NavLink key={to} to={to} end onClick={onNavigate} className={navLinkClass}>
            {({ isActive }) => (
              <>
                <IconEl size={18} strokeWidth={1.9} className={isActive ? 'text-brand-ink' : ''} aria-hidden="true" />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
        <div className="flex items-center gap-3 px-2">
          {user?.avatar ? (
            <img src={resolveFileUrl(user.avatar)} alt="" className="size-10 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand-ink" aria-hidden="true">
              {initial}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{name}</p>
            <p className="text-[0.8125rem] text-ink-3">{role}</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium text-ink-2 transition-colors hover:bg-sunken hover:text-ink"
          >
            <LogOut size={16} strokeWidth={1.9} aria-hidden="true" /> Log out
          </button>
          {utilities}
        </div>
      </div>
    </div>
  );
};

const DashboardLayout = ({ children }) => {
  const { user } = useAuth();
  // Employers work inside the navy workspace chrome; job seekers keep the light shell.
  const isEmployer = user?.role === 'employer';
  const chrome = isEmployer ? 'workspace-navy' : '';
  const [mobileOpen, setMobileOpen] = useState(false);

  // Role-scoped action colour (see .role-employer in index.css); on <html> so
  // dialogs portaled to <body> pick it up as well.
  useEffect(() => {
    document.documentElement.classList.toggle('role-employer', isEmployer);
    return () => document.documentElement.classList.remove('role-employer');
  }, [isEmployer]);
  const isDesktop = useSyncExternalStore(subscribeDesktop, getDesktop, () => true);
  const utilities = <NavUtilities placement={isDesktop ? 'top-start' : 'bottom-end'} />;

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMobileOpen(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <div className="min-h-dvh bg-paper">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-[var(--shadow-pop)]"
      >
        Skip to content
      </a>

      {isDesktop && (
        <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-line bg-chrome ${chrome}`}>
          <SidebarContent utilities={utilities} />
        </aside>
      )}

      <AnimatePresence>
        {!isDesktop && mobileOpen && (
          <div className="fixed inset-0 z-50">
            <motion.div
              className="absolute inset-0 bg-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
              className={`absolute inset-y-0 left-0 w-[min(18rem,85vw)] bg-chrome shadow-[var(--shadow-pop)] ${chrome}`}
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="absolute top-5 right-3 flex size-10 items-center justify-center rounded-full text-ink-2 hover:bg-sunken hover:text-ink"
              >
                <X size={20} aria-hidden="true" />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        {!isDesktop && (
          <header className={`sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-chrome px-3 sm:px-5 ${chrome}`}>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                className="flex size-10 items-center justify-center rounded-full text-ink hover:bg-sunken"
              >
                <Menu size={22} strokeWidth={2} aria-hidden="true" />
              </button>
              <Logo compact />
            </div>
            {utilities}
          </header>
        )}
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-7 outline-none sm:px-6 sm:py-9 lg:px-10 lg:py-11">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
