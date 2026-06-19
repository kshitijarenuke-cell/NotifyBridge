/**
 * pages/Dashboard.jsx
 * Overview with summary stat cards and recent notifications table.
 */

import { useEffect, useState } from 'react';
import {
  Send, CheckCircle, XCircle, Clock, Smartphone,
  RefreshCw, Bell,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import api from '../hooks/useApi';

export default function Dashboard() {
  const [analytics, setAnalytics]   = useState(null);
  const [recent, setRecent]         = useState([]);
  const [devices, setDevices]       = useState(0);
  const [loading, setLoading]       = useState(true);

  const fetchData = async () => {
    try {
      const [aRes, nRes, dRes] = await Promise.all([
        api.get('/analytics'),
        api.get('/notifications?limit=8'),
        api.get('/device-token'),
      ]);
      setAnalytics(aRes.data);
      setRecent(nRes.data);
      setDevices(dRes.data.length);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const fmt = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your notification platform</p>
        </div>
        <button onClick={fetchData} className="btn-secondary text-sm">
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48 text-slate-400">
          <RefreshCw size={24} className="animate-spin mr-2" /> Loading dashboard…
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
            <StatCard
              title="Total Notifications"
              value={analytics?.total_sent ?? 0}
              icon={<Bell size={20} />}
              color="blue"
              subtitle="All time"
            />
            <StatCard
              title="Delivered"
              value={analytics?.delivered ?? 0}
              icon={<CheckCircle size={20} />}
              color="green"
              subtitle={`${analytics?.success_rate ?? 0}% success rate`}
            />
            <StatCard
              title="Failed"
              value={analytics?.failed ?? 0}
              icon={<XCircle size={20} />}
              color="red"
            />
            <StatCard
              title="Pending Queue"
              value={analytics?.pending ?? 0}
              icon={<Clock size={20} />}
              color="orange"
            />
            <StatCard
              title="Registered Devices"
              value={devices}
              icon={<Smartphone size={20} />}
              color="purple"
            />
          </div>

          {/* Recent Notifications */}
          <div className="glass-card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-700 flex items-center gap-2">
                <Send size={16} className="text-blue-600" />
                Recent Notifications
              </h2>
              <span className="text-xs text-slate-400">{recent.length} latest</span>
            </div>

            {recent.length === 0 ? (
              <div className="text-center py-14 text-slate-400">
                <Bell size={36} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">No notifications yet. Send your first one!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Platform</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((n) => (
                      <tr key={n._id}>
                        <td className="font-medium text-slate-800">{n.title}</td>
                        <td>
                          <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium capitalize">
                            {n.platform}
                          </span>
                        </td>
                        <td>
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize ${
                            n.priority === 'high' ? 'bg-red-50 text-red-600' :
                            n.priority === 'low'  ? 'bg-slate-100 text-slate-500' :
                            'bg-blue-50 text-blue-600'
                          }`}>
                            {n.priority}
                          </span>
                        </td>
                        <td><StatusBadge status={n.status} /></td>
                        <td className="text-slate-400 text-xs">{fmt(n.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
