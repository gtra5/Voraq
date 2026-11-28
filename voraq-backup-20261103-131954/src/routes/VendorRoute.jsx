import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Vendor (recruiter agency) pages: signed in AND flagged as a vendor by an admin.
const VendorRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper" role="status" aria-label="Loading">
        <div className="size-8 animate-spin rounded-full border-2 border-line-strong border-t-brand" />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/vendor/login" replace />;
  if (user?.role !== 'employer' || !user?.isVendor) return <Navigate to="/dashboard/employer" replace />;
  return children;
};

export default VendorRoute;
