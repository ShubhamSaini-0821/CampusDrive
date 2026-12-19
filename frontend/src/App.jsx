import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import Landing from './pages/Landing.jsx';
import Auth from './pages/Auth.jsx';
import WorkspaceSetup from './pages/WorkspaceSetup.jsx';
import Overview from './pages/Overview.jsx';
import Files from './pages/Files.jsx';
import VersionHistory from './pages/VersionHistory.jsx';
import Activity from './pages/Activity.jsx';
import WorkspaceSettings from './pages/WorkspaceSettings.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/workspace" element={<WorkspaceSetup />} />
      </Route>

      <Route element={<ProtectedRoute requireTenant />}>
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<Overview />} />
          <Route path="files" element={<Files />} />
          <Route path="files/:id/versions" element={<VersionHistory />} />
          <Route path="activity" element={<Activity />} />
          <Route path="settings" element={<WorkspaceSettings />} />
        </Route>
      </Route>

      <Route path="/dashboard" element={<Navigate to="/app" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
