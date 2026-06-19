/**
 * pages/NotificationHistory.jsx
 * Searchable, filterable table of all notifications with status badges.
 */

import { useEffect, useState, useCallback } from 'react';
import { Search, Filter, RefreshCw, Bell, X } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import api from '../hooks/useApi';

const STATUSES  = ['all', 'pending', 'delivered', 'failed'];
const PLATFORMS = ['all', 'android', 'ios', 'web', 'desktop', 'iot'];

export default function NotificationHistory() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [search, setSearch]               = useState('');
  const [statusFilter, setStatusFilter]   = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search)                         params.set('search', search);
      if (statusFilter !== 'all')         params.set('status', statusFilter);
      if (platformFilter !== 'all')       params.set('platform', platformFilter);
      const res = await api.get(`/notifications/history?${params}`);
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, platformFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchHistory, 300);   // debounce search
    return () => clearTimeout(timer);
  }, [fetchHistory]);

  const fmt = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit', month: 'short',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const truncate = (str, n = 50) => str?.length > n ? str.substring(0, n) + '…' : str;

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setPlatformFilter('all');
  };

  const hasFilters = search || statusFilter !== 'all' || platformFilter !== 'all';

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Notification History</h1>
          <p className="page-subtitle">{notifications.length} notifications found</p>
        </div>
        <button onClick={fetchHistory} className="btn-secondary text-sm">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="history-search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search notifications…"
            className="form-input pl-9 py-2 text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={15} className="text-slate-400" />
          <select
            id="history-status-filter"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="form-input py-2 text-sm w-36"
          >
            {STATUSES.map(s => (
              <option key={s} value={s} className="capitalize">
                {s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>

          <select
            id="history-platform-filter"
            value={platformFilter}
            onChange={e => setPlatformFilter(e.target.value)}
            className="form-input py-2 text-sm w-36"
          >
            {PLATFORMS.map(p => (
              <option key={p} value={p} className="capitalize">
                {p === 'all' ? 'All Platforms' : p.toUpperCase()}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button onClick={clearFilters} className="btn-secondary py-2 text-sm">
              <X size={14} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48 text-slate-400">
            <RefreshCw size={20} className="animate-spin mr-2" /> Loading…
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Bell size={40} className="mx-auto mb-3 opacity-25" />
            <p className="text-sm font-medium">No notifications match your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Message</th>
                  <th>Platform</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map((n) => (
                  <tr key={n._id}>
                    <td className="font-mono text-xs text-slate-400">{n._id.slice(-8)}</td>
                    <td className="font-medium text-slate-800 max-w-[180px]">{n.title}</td>
                    <td className="text-slate-500 text-xs max-w-[200px]">{truncate(n.message, 40)}</td>
                    <td>
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium uppercase">
                        {n.platform}
                      </span>
                    </td>
                    <td>
                      <span className={`px-2 py-0.5 rounded-md text-xs font-medium capitalize ${
                        n.priority === 'high' ? 'text-red-600 bg-red-50' :
                        n.priority === 'low'  ? 'text-slate-400 bg-slate-50' :
                        'text-blue-600 bg-blue-50'
                      }`}>{n.priority}</span>
                    </td>
                    <td><StatusBadge status={n.status} /></td>
                    <td className="text-xs text-slate-400 whitespace-nowrap">{fmt(n.created_at)}</td>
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
