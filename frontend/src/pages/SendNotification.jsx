/**
 * pages/SendNotification.jsx
 * Form to compose and send a notification to the backend queue.
 */

import { useState, useEffect } from 'react';
import { Send, CheckCircle, AlertCircle, Zap } from 'lucide-react';
import api from '../hooks/useApi';

const PLATFORMS = ['Android', 'iOS', 'Web', 'Desktop', 'IoT'];
const PRIORITIES = ['low', 'normal', 'high'];

export default function SendNotification() {
  const [form, setForm] = useState({
    title:        '',
    message:      '',
    platform:     'Android',
    device_token: '',
    priority:     'normal',
    scheduled_at: '',
  });
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState('');
  const [error, setError]       = useState('');
  const [templates, setTemplates] = useState([]);
  const [devices, setDevices]   = useState([]);

  useEffect(() => {
    api.get('/template').then(r => setTemplates(r.data)).catch(() => {});
    api.get('/device-token').then(r => setDevices(r.data)).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const applyTemplate = (tmpl) => {
    setForm(prev => ({
      ...prev,
      title:   tmpl.title,
      message: tmpl.message_body,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const payload = {
        ...form,
        scheduled_at: form.scheduled_at || null,
      };
      const res = await api.post('/notifications/send', payload);
      setSuccess(`Notification queued! ID: ${res.data.notification_id}`);
      setForm(prev => ({ ...prev, title: '', message: '', device_token: '', scheduled_at: '' }));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send notification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Send Notification</h1>
        <p className="page-subtitle">Compose and dispatch a push notification</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main form */}
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="font-semibold text-slate-700 mb-6 flex items-center gap-2">
            <Send size={16} className="text-blue-600" />
            Notification Details
          </h2>

          {success && (
            <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm flex items-center gap-2">
              <CheckCircle size={16} /> {success}
            </div>
          )}
          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="form-label">Notification Title *</label>
              <input
                id="notif-title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Your Order Has Been Delivered"
                className="form-input"
                required
              />
            </div>

            <div>
              <label className="form-label">Message *</label>
              <textarea
                id="notif-message"
                name="message"
                value={form.message}
                onChange={handleChange}
                rows={4}
                placeholder="Enter notification body text…"
                className="form-input resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Platform *</label>
                <select
                  id="notif-platform"
                  name="platform"
                  value={form.platform}
                  onChange={handleChange}
                  className="form-input"
                >
                  {PLATFORMS.map(p => (
                    <option key={p} value={p.toLowerCase()}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Priority</label>
                <select
                  id="notif-priority"
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="form-input"
                >
                  {PRIORITIES.map(p => (
                    <option key={p} value={p} className="capitalize">{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">Device Token *</label>
              {devices.length > 0 ? (
                <select
                  id="notif-device-token"
                  name="device_token"
                  value={form.device_token}
                  onChange={handleChange}
                  className="form-input"
                  required
                >
                  <option value="">— Select a registered device token —</option>
                  {devices.map(d => (
                    <option key={d._id} value={d.device_token}>
                      [{d.platform.toUpperCase()}] {d.user_id} — {d.device_token.substring(0, 20)}…
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="notif-device-token-input"
                  name="device_token"
                  value={form.device_token}
                  onChange={handleChange}
                  placeholder="e.g. fcm_token_abc123xyz"
                  className="form-input"
                  required
                />
              )}
            </div>

            <div>
              <label className="form-label">Schedule Time <span className="text-slate-400 font-normal">(optional)</span></label>
              <input
                id="notif-schedule"
                name="scheduled_at"
                type="datetime-local"
                value={form.scheduled_at}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <button
              id="notif-send-btn"
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center text-base py-3"
            >
              <Send size={18} />
              {loading ? 'Sending…' : 'Send Notification'}
            </button>
          </form>
        </div>

        {/* Templates panel */}
        <div className="space-y-4">
          <div className="glass-card p-5">
            <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2 text-sm">
              <Zap size={15} className="text-orange-500" />
              Quick Templates
            </h3>
            {templates.length === 0 ? (
              <p className="text-sm text-slate-400">No templates yet.</p>
            ) : (
              <div className="space-y-2">
                {templates.map(t => (
                  <button
                    key={t._id}
                    type="button"
                    onClick={() => applyTemplate(t)}
                    className="w-full text-left px-4 py-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors duration-200 border border-blue-100"
                  >
                    <p className="text-sm font-semibold text-blue-700">{t.template_name}</p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{t.title}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="glass-card p-5">
            <h3 className="font-semibold text-slate-700 mb-3 text-sm">💡 Tips</h3>
            <ul className="text-xs text-slate-500 space-y-2">
              <li>• High priority notifications are processed first</li>
              <li>• Failed notifications are retried up to 3 times</li>
              <li>• Monitor delivery in Queue Monitor</li>
              <li>• Add device tokens in the Devices page</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
