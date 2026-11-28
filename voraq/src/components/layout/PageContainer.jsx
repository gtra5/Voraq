import Navbar from './Navbar';
import Footer from './Footer';

const PageContainer = ({ children, className = '', showFooter = true }) => (
  <div className="flex min-h-dvh flex-col bg-paper">
    <Navbar />
    <main className={`flex-1 ${className}`}>{children}</main>
    {showFooter && <Footer />}
  </div>
);

export default PageContainer;
