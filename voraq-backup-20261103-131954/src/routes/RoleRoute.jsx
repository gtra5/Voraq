import ProtectedRoute from './ProtectedRoute';

const RoleRoute = ({ role = 'employer', children }) => (
  <ProtectedRoute requiredRole={role}>{children}</ProtectedRoute>
);

export default RoleRoute;