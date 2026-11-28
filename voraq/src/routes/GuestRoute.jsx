import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const GuestRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper" role="status" aria-label="Loading">
        <div className="size-8 animate-spin rounded-full border-2 border-line-strong border-t-brand" />
      </div>
    );
  }

  if (isAuthenticated) {
    const target = user?.role === 'employer' ? '/dashboard/employer' : '/dashboard';
    return <Navigate to={target} replace />;
  }

  return children;
};

export default GuestRoute;
