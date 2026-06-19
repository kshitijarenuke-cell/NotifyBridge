/**
 * pages/Settings.jsx
 * Application settings and configuration overview page.
 */

import { Settings as SettingsIcon, Server, Database, Shield, Bell, Info, CheckCircle } from 'lucide-react';

export default function Settings() {
  const CONFIG_ITEMS = [
    { label: 'Queue Type',           value: 'FIFO (First In, First Out)',   icon: <Server size={16} /> },
    { label: 'Max Retry Attempts',   value: '3 per notification',           icon: <Bell size={16} /> },
    { label: 'Processing Interval',  value: '~2 seconds per item',          icon: <Server size={16} /> },
    { label: 'Delivery Success Rate','value': '75% (simulated)',            icon: <CheckCircle size={16} /> },
    { label: 'Database',             value: 'MongoDB (PyMongo)',            icon: <Database size={16} /> },
    { label: 'Auth',                 value: 'JWT (flask-jwt-extended)',     icon: <Shield size={16} /> },
    { label: 'Backend',              value: 'Python Flask + Flask-CORS',    icon: <Server size={16} /> },
    { label: 'Frontend',             value: 'React + Tailwind CSS (Vite)', icon: <Info size={16} /> },
  ];

  const COLLECTIONS = [
    { name: 'users',          desc: 'Registered admin accounts' },
    { name: 'notifications',  desc: 'All sent notifications with delivery status' },
    { name: 'delivery_logs',  desc: 'Per-attempt delivery log entries' },
    { name: 'device_tokens',  desc: 'Registered device token records' },
    { name: 'templates',      desc: 'Reusable notification templates' },
  ];

  const ENDPOINTS = [
    { method: 'POST', path: '/register',               desc: 'Register a new user' },
    { method: 'POST', path: '/login',                  desc: 'Authenticate and get JWT' },
    { method: 'POST', path: '/notifications/send',     desc: 'Send a notification' },
    { method: 'GET',  path: '/notifications',          desc: 'List all notifications' },
    { method: 'GET',  path: '/notifications/history',  desc: 'Filtered notification history' },
    { method: 'GET',  path: '/queue',                  desc: 'Current queue snapshot' },
    { method: 'GET',  path: '/analytics',              desc: 'Aggregated delivery stats' },
    { method: 'POST', path: '/device-token',           desc: 'Register a device token' },
    { method: 'GET',  path: '/device-token',           desc: 'List all device tokens' },
    { method: 'DELETE',path: '/device-token/<id>',    desc: 'Remove a device token' },
    { method: 'POST', path: '/template',               desc: 'Create a template' },
    { method: 'GET',  path: '/template',               desc: 'List all templates' },
    { method: 'PUT',  path: '/template/<id>',          desc: 'Update a template' },
    { method: 'DELETE',path: '/template/<id>',        desc: 'Delete a template' },
  ];

  const METHOD_COLOR = {
    GET:    'bg-green-100 text-green-700',
    POST:   'bg-blue-100 text-blue-700',
    PUT:    'bg-orange-100 text-orange-700',
    DELETE: 'bg-red-100 text-red-700',
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings & Info</h1>
        <p className="page-subtitle">Application configuration and API reference</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* System config */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <SettingsIcon size={16} className="text-blue-600" />
            System Configuration
          </h2>
          <div className="space-y-3">
            {CONFIG_ITEMS.map(({ label, value, icon }) => (
              <div key={label} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <span className="text-slate-400">{icon}</span>
                  {label}
                </div>
                <span className="text-sm font-medium text-slate-700 text-right">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* MongoDB collections */}
        <div className="glass-card p-6">
          <h2 className="font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <Database size={16} className="text-blue-600" />
            MongoDB Collections
          </h2>
          <div className="space-y-3">
            {COLLECTIONS.map(({ name, desc }) => (
              <div key={name} className="flex items-start gap-3 py-2.5 border-b border-slate-50 last:border-0">
                <span className="px-2.5 py-1 bg-slate-800 text-green-400 rounded font-mono text-xs mt-0.5 flex-shrink-0">
                  {name}
                </span>
                <span className="text-sm text-slate-500">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* API reference */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700 flex items-center gap-2">
            <Server size={16} className="text-blue-600" />
            API Reference
            <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
              Base: http://localhost:5000
            </span>
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Method</th>
                <th>Endpoint</th>
                <th>Description</th>
                <th>Auth</th>
              </tr>
            </thead>
            <tbody>
              {ENDPOINTS.map(({ method, path, desc }) => (
                <tr key={`${method}-${path}`}>
                  <td>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${METHOD_COLOR[method]}`}>
                      {method}
                    </span>
                  </td>
                  <td className="font-mono text-xs text-slate-600">{path}</td>
                  <td className="text-sm text-slate-500">{desc}</td>
                  <td className="text-xs">
                    {path === '/register' || path === '/login' ? (
                      <span className="text-slate-400">Public</span>
                    ) : (
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-xs font-medium">JWT</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* About */}
      <div className="glass-card p-6 mt-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center flex-shrink-0">
            <Bell size={22} className="text-white" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg">NotifyBridge v1.0</h3>
            <p className="text-slate-500 text-sm mt-1">
              A student demonstration project simulating a cross-platform push notification management platform
              inspired by Firebase Cloud Messaging (FCM) and OneSignal. This system does not integrate with
              real push notification services — all delivery is simulated for educational purposes.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {['React', 'Tailwind CSS', 'Flask', 'MongoDB', 'JWT', 'Python Queue'].map(tag => (
                <span key={tag} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
