import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** requireTenant: also require a selected workspace. */
export default function ProtectedRoute({ requireTenant = false }) {
  const { user, tenant } = useAuth();
  if (!user?.id) return <Navigate to="/auth" replace />;
  if (requireTenant && !tenant?.id) return <Navigate to="/workspace" replace />;
  return <Outlet />;
}
