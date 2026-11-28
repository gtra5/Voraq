import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import Button from '../components/ui/Button';
import { buttonClasses } from '../components/ui/buttonStyles';
import Seo from '../components/Seo';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <PageContainer>
      <Seo title="Page not found" />
      <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-24 text-center sm:py-32">
        <p className="font-display text-[5rem] leading-none tracking-[-0.04em] text-brand-ink sm:text-[7rem]" aria-hidden="true">404</p>
        <h1 className="mt-6 text-3xl tracking-[-0.02em] text-ink sm:text-4xl">Page not found</h1>
        <p className="mt-4 text-ink-2">The page you're looking for doesn't exist or has been moved.</p>
        <div className="mt-8 flex w-full max-w-xs flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row">
          <Link to="/" className={buttonClasses({ size: 'lg' })}>Go to homepage</Link>
          <Button variant="secondary" size="lg" onClick={() => navigate(-1)}>
            <ArrowLeft aria-hidden="true" /> Go back
          </Button>
        </div>
      </div>
    </PageContainer>
  );
};

export default NotFound;
