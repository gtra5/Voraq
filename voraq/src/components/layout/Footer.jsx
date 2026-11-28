import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';

const LINKS = [
  { to: '/about', label: 'About' },
  { to: '/privacy', label: 'Privacy' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

const Footer = () => (
  <footer className="border-t border-line bg-paper">
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
      <Logo compact />
      <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-2">
        {LINKS.map(({ to, label }) => (
          <Link key={to} to={to} className="rounded-sm hover:text-ink hover:underline">{label}</Link>
        ))}
      </nav>
      <p className="text-sm text-ink-3">© {new Date().getFullYear()} voraq. All rights reserved.</p>
    </div>
  </footer>
);

export default Footer;
