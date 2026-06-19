/**
 * App.jsx — Root router configuration for NotifyBridge.
 * Public routes: /login, /register
 * Protected routes: everything else (wrapped in PrivateRoute + Layout)
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';

import Login               from './pages/Login';
import Register            from './pages/Register';
import Dashboard           from './pages/Dashboard';
import SendNotification    from './pages/SendNotification';
import NotificationHistory from './pages/NotificationHistory';
import QueueMonitor        from './pages/QueueMonitor';
import Analytics           from './pages/Analytics';
import DeviceTokens        from './pages/DeviceTokens';
import Templates           from './pages/Templates';
import Settings            from './pages/Settings';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected — all share the sidebar Layout */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index                  element={<Dashboard />} />
            <Route path="send"            element={<SendNotification />} />
            <Route path="history"         element={<NotificationHistory />} />
            <Route path="queue"           element={<QueueMonitor />} />
            <Route path="analytics"       element={<Analytics />} />
            <Route path="devices"         element={<DeviceTokens />} />
            <Route path="templates"       element={<Templates />} />
            <Route path="settings"        element={<Settings />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
