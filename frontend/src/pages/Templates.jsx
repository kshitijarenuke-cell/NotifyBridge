/**
 * pages/Templates.jsx
 * Manage reusable notification templates: Create / Edit (modal) / Delete.
 * 4 default templates are seeded by the backend on first load.
 */

import { useEffect, useState } from 'react';
import { FileText, Plus, Pencil, Trash2, RefreshCw, X, Save, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../hooks/useApi';

const EMPTY_FORM = { template_name: '', title: '', message_body: '' };

export default function Templates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(null);   // null | { mode: 'create'|'edit', data }
  const [form, setForm]           = useState(EMPTY_FORM);
  const [saving, setSaving]       = useState(false);
  const [msg, setMsg]             = useState({ type: '', text: '' });

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await api.get('/template');
      setTemplates(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTemplates(); }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setModal({ mode: 'create' });
  };

  const openEdit = (tmpl) => {
    setForm({
      template_name: tmpl.template_name,
      title:         tmpl.title,
      message_body:  tmpl.message_body,
    });
    setModal({ mode: 'edit', id: tmpl._id });
  };

  const closeModal = () => {
    setModal(null);
    setForm(EMPTY_FORM);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      if (modal.mode === 'create') {
        await api.post('/template', form);
        setMsg({ type: 'success', text: 'Template created!' });
      } else {
        await api.put(`/template/${modal.id}`, form);
        setMsg({ type: 'success', text: 'Template updated!' });
      }
      closeModal();
      fetchTemplates();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to save template' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete template "${name}"?`)) return;
    try {
      await api.delete(`/template/${id}`);
      setTemplates(prev => prev.filter(t => t._id !== id));
      setMsg({ type: 'success', text: 'Template deleted.' });
    } catch (err) {
      setMsg({ type: 'error', text: 'Failed to delete template.' });
    }
  };

  const CARD_COLORS = [
    'from-blue-500 to-indigo-600',
    'from-green-500 to-teal-600',
    'from-orange-500 to-amber-600',
    'from-purple-500 to-violet-600',
    'from-pink-500 to-rose-600',
    'from-cyan-500 to-blue-600',
  ];

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Templates</h1>
          <p className="page-subtitle">Reusable notification templates</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchTemplates} className="btn-secondary text-sm">
            <RefreshCw size={15} /> Refresh
          </button>
          <button onClick={openCreate} className="btn-primary text-sm">
            <Plus size={15} /> New Template
          </button>
        </div>
      </div>

      {/* Toast */}
      {msg.text && (
        <div className={`mb-6 px-4 py-3 rounded-xl text-sm flex items-center gap-2 ${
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

      {/* Template grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48 text-slate-400">
          <RefreshCw size={20} className="animate-spin mr-2" /> Loading…
        </div>
      ) : templates.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <FileText size={44} className="mx-auto mb-4 opacity-20" />
          <p className="font-medium">No templates yet</p>
          <button onClick={openCreate} className="btn-primary mx-auto mt-4">
            <Plus size={16} /> Create First Template
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {templates.map((t, i) => (
            <div key={t._id} className="glass-card overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
              {/* Gradient header */}
              <div className={`h-2 bg-gradient-to-r ${CARD_COLORS[i % CARD_COLORS.length]}`} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${CARD_COLORS[i % CARD_COLORS.length]} flex items-center justify-center`}>
                    <FileText size={18} className="text-white" />
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(t)}
                      className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(t._id, t.template_name)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <h3 className="font-bold text-slate-800 text-base mb-1">{t.template_name}</h3>
                <p className="text-sm font-medium text-slate-600 mb-2">{t.title}</p>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{t.message_body}</p>
              </div>
            </div>
          ))}

          {/* Add card */}
          <button
            onClick={openCreate}
            className="glass-card p-5 flex flex-col items-center justify-center gap-3 text-slate-400 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/30 transition-all duration-200 border-2 border-dashed border-slate-200 min-h-[180px]"
          >
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
              <Plus size={22} />
            </div>
            <span className="text-sm font-medium">Add Template</span>
          </button>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="font-bold text-slate-800">
                {modal.mode === 'create' ? '✨ Create Template' : '✏️ Edit Template'}
              </h2>
              <button onClick={closeModal} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">
                <X size={18} />
              </button>
            </div>

            {msg.type === 'error' && (
              <div className="mx-6 mt-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                {msg.text}
              </div>
            )}

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="form-label">Template Name *</label>
                <input
                  id="tmpl-name"
                  value={form.template_name}
                  onChange={e => setForm(p => ({ ...p, template_name: e.target.value }))}
                  placeholder="e.g. Welcome Message"
                  className="form-input"
                  required
                />
              </div>
              <div>
                <label className="form-label">Notification Title *</label>
                <input
                  id="tmpl-title"
                  value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Welcome to NotifyBridge!"
                  className="form-input"
                  required
                />
              </div>
              <div>
                <label className="form-label">Message Body *</label>
                <textarea
                  id="tmpl-body"
                  value={form.message_body}
                  onChange={e => setForm(p => ({ ...p, message_body: e.target.value }))}
                  rows={4}
                  placeholder="Enter the notification message text…"
                  className="form-input resize-none"
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button id="tmpl-save-btn" type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                  <Save size={16} />
                  {saving ? 'Saving…' : modal.mode === 'create' ? 'Create Template' : 'Save Changes'}
                </button>
                <button type="button" onClick={closeModal} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
