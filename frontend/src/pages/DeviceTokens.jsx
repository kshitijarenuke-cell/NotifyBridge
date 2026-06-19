/**
 * pages/DeviceTokens.jsx
 * Manage registered device tokens: add new tokens and delete existing ones.
 */

import { useEffect, useState } from 'react';
import { Smartphone, Plus, Trash2, RefreshCw, X, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../hooks/useApi';

const PLATFORMS = ['android', 'ios', 'web', 'desktop', 'iot'];

const PLATFORM_ICONS = {
  android: '🤖',
  ios:     '🍎',
  web:     '🌐',
  desktop: '🖥️',
  iot:     '📡',
};

export default function DeviceTokens() {
  const [tokens, setTokens]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]       = useState({ user_id: '', device_token: '', platform: 'android' });
  const [saving, setSaving]   = useState(false);
  const [msg, setMsg]         = useState({ type: '', text: '' });

  const fetchTokens = async () => {
    setLoading(true);
    try {
      const res = await api.get('/device-token');
      setTokens(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTokens(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      await api.post('/device-token', form);
      setMsg({ type: 'success', text: 'Device token registered successfully!' });
      setForm({ user_id: '', device_token: '', platform: 'android' });
      setShowForm(false);
      fetchTokens();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to add token' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this device token?')) return;
    try {
      await api.delete(`/device-token/${id}`);
      setTokens(prev => prev.filter(t => t._id !== id));
      setMsg({ type: 'success', text: 'Device token deleted.' });
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to delete token.' });
    }
  };

  const fmt = (iso) => iso ? new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Device Tokens</h1>
          <p className="page-subtitle">{tokens.length} registered device{tokens.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchTokens} className="btn-secondary text-sm">
            <RefreshCw size={15} /> Refresh
          </button>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">
            {showForm ? <X size={15} /> : <Plus size={15} />}
            {showForm ? 'Cancel' : 'Add Token'}
          </button>
        </div>
      </div>

      {/* Toast message */}
      {msg.text && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm flex items-center gap-2 ${
          msg.type === 'success'
            ? 'bg-green-50 border border-green-200 text-green-700'
            : 'bg-red-50 border border-red-200 text-red-600'
        }`}>
          {msg.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {msg.text}
          <button onClick={() => setMsg({ type: '', text: '' })} className="ml-auto">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Add token form */}
      {showForm && (
        <div className="glass-card p-6 mb-6">
          <h2 className="font-semibold text-slate-700 mb-5 flex items-center gap-2">
            <Plus size={16} className="text-blue-600" />
            Register New Device Token
          </h2>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="form-label">User ID *</label>
              <input
                id="dt-user-id"
                value={form.user_id}
                onChange={e => setForm(p => ({ ...p, user_id: e.target.value }))}
                placeholder="e.g. user_001"
                className="form-input"
                required
              />
            </div>
            <div>
              <label className="form-label">Device Token *</label>
              <input
                id="dt-token"
                value={form.device_token}
                onChange={e => setForm(p => ({ ...p, device_token: e.target.value }))}
                placeholder="e.g. fcm_abc123xyz789"
                className="form-input"
                required
              />
            </div>
            <div>
              <label className="form-label">Platform *</label>
              <select
                id="dt-platform"
                value={form.platform}
                onChange={e => setForm(p => ({ ...p, platform: e.target.value }))}
                className="form-input"
              >
                {PLATFORMS.map(p => (
                  <option key={p} value={p} className="capitalize">
                    {PLATFORM_ICONS[p]} {p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3 flex gap-3">
              <button id="dt-save-btn" type="submit" disabled={saving} className="btn-primary">
                <Plus size={16} />
                {saving ? 'Saving…' : 'Register Token'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Token table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40 text-slate-400">
            <RefreshCw size={20} className="animate-spin mr-2" /> Loading…
          </div>
        ) : tokens.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Smartphone size={44} className="mx-auto mb-4 opacity-20" />
            <p className="font-medium text-slate-500">No device tokens registered</p>
            <p className="text-sm mt-1">Click "Add Token" to register your first device</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User ID</th>
                  <th>Device Token</th>
                  <th>Platform</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tokens.map((t, i) => (
                  <tr key={t._id}>
                    <td className="text-slate-400 text-xs">{i + 1}</td>
                    <td className="font-medium text-slate-700">{t.user_id}</td>
                    <td className="font-mono text-xs text-slate-500 max-w-[200px] truncate">{t.device_token}</td>
                    <td>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium capitalize">
                        {PLATFORM_ICONS[t.platform?.toLowerCase()]} {t.platform}
                      </span>
                    </td>
                    <td className="text-xs text-slate-400">{fmt(t.created_at)}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(t._id)}
                        className="btn-danger text-xs py-1.5 px-3"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
