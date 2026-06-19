/**
 * pages/Analytics.jsx
 * Delivery statistics with stat cards and CSS-based platform bar charts.
 */

import { useEffect, useState } from 'react';
import {
  BarChart2, Send, CheckCircle, XCircle, Clock,
  RefreshCw, TrendingUp,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import api from '../hooks/useApi';

export default function Analytics() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.get('/analytics');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  const PLATFORM_COLORS = {
    android: 'bg-green-500',
    ios:     'bg-blue-500',
    web:     'bg-purple-500',
    desktop: 'bg-orange-500',
    iot:     'bg-pink-500',
  };

  const maxTotal = data?.platform_breakdown?.reduce((m, p) => Math.max(m, p.total), 1) || 1;

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Delivery performance and statistics</p>
        </div>
        <button onClick={fetchAnalytics} className="btn-secondary text-sm">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48 text-slate-400">
          <RefreshCw size={24} className="animate-spin mr-2" /> Loading analytics…
        </div>
      ) : (
        <>
          {/* Overview stat cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            <StatCard
              title="Total Sent"
              value={data?.total_sent ?? 0}
              icon={<Send size={20} />}
              color="blue"
            />
            <StatCard
              title="Delivered"
              value={data?.delivered ?? 0}
              icon={<CheckCircle size={20} />}
              color="green"
              subtitle="Successfully delivered"
            />
            <StatCard
              title="Failed"
              value={data?.failed ?? 0}
              icon={<XCircle size={20} />}
              color="red"
              subtitle="All retries exhausted"
            />
            <StatCard
              title="Success Rate"
              value={`${data?.success_rate ?? 0}%`}
              icon={<TrendingUp size={20} />}
              color="purple"
              subtitle="Delivery success"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Delivery breakdown donut-style card */}
            <div className="glass-card p-6">
              <h2 className="font-semibold text-slate-700 mb-5 flex items-center gap-2">
                <BarChart2 size={16} className="text-blue-600" />
                Delivery Breakdown
              </h2>

              {data?.total_sent === 0 ? (
                <p className="text-slate-400 text-sm text-center py-8">No data yet.</p>
              ) : (
                <div className="space-y-4">
                  {[
                    { label: 'Delivered', count: data.delivered,   color: 'bg-green-500',  text: 'text-green-700' },
                    { label: 'Failed',    count: data.failed,      color: 'bg-red-500',    text: 'text-red-700' },
                    { label: 'Pending',   count: data.pending,     color: 'bg-orange-400', text: 'text-orange-700' },
                  ].map(({ label, count, color, text }) => {
                    const pct = data.total_sent > 0 ? Math.round((count / data.total_sent) * 100) : 0;
                    return (
                      <div key={label}>
                        <div className="flex justify-between mb-1.5">
                          <span className="text-sm font-medium text-slate-600">{label}</span>
                          <span className={`text-sm font-bold ${text}`}>{count} ({pct}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2.5">
                          <div
                            className={`${color} h-2.5 rounded-full transition-all duration-700`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Summary row */}
              {data?.total_sent > 0 && (
                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-around text-center">
                  {[
                    { label: 'Total',     value: data.total_sent, color: 'text-blue-600' },
                    { label: 'Delivered', value: data.delivered,  color: 'text-green-600' },
                    { label: 'Failed',    value: data.failed,     color: 'text-red-600' },
                  ].map(({ label, value, color }) => (
                    <div key={label}>
                      <p className={`text-2xl font-bold ${color}`}>{value}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Platform breakdown */}
            <div className="glass-card p-6">
              <h2 className="font-semibold text-slate-700 mb-5 flex items-center gap-2">
                <TrendingUp size={16} className="text-blue-600" />
                Platform Breakdown
              </h2>

              {(!data?.platform_breakdown || data.platform_breakdown.length === 0) ? (
                <p className="text-slate-400 text-sm text-center py-8">No platform data yet.</p>
              ) : (
                <div className="space-y-4">
                  {data.platform_breakdown.map((p) => {
                    const barColor = PLATFORM_COLORS[p._id?.toLowerCase()] || 'bg-slate-500';
                    const pct = Math.round((p.total / maxTotal) * 100);
                    const successPct = p.total > 0 ? Math.round((p.delivered / p.total) * 100) : 0;
                    return (
                      <div key={p._id}>
                        <div className="flex justify-between mb-1.5">
                          <span className="text-sm font-semibold text-slate-700 uppercase">{p._id}</span>
                          <span className="text-xs text-slate-500">
                            {p.total} sent · {successPct}% success
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-3">
                          <div
                            className={`${barColor} h-3 rounded-full transition-all duration-700`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex gap-4 mt-1.5 text-xs text-slate-400">
                          <span className="text-green-600">✓ {p.delivered} delivered</span>
                          <span className="text-red-500">✗ {p.failed} failed</span>
                          <span className="text-orange-500">⏱ {p.pending} pending</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Recent delivery logs */}
          {data?.recent_logs?.length > 0 && (
            <div className="glass-card overflow-hidden mt-6">
              <div className="px-6 py-4 border-b border-slate-100">
                <h2 className="font-semibold text-slate-700 flex items-center gap-2">
                  <Clock size={16} className="text-blue-600" />
                  Recent Delivery Logs
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Notification ID</th>
                      <th>Attempt</th>
                      <th>Status</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent_logs.map((log) => (
                      <tr key={log._id}>
                        <td className="font-mono text-xs text-slate-400">{log.notification_id?.slice(-10)}</td>
                        <td>
                          <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium">
                            Attempt {log.attempt}
                          </span>
                        </td>
                        <td>
                          <span className={`text-xs font-semibold ${
                            log.delivery_status === 'success' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {log.delivery_status === 'success' ? '✓ Success' : '✗ Failed'}
                          </span>
                        </td>
                        <td className="text-xs text-slate-400">
                          {new Date(log.timestamp).toLocaleString('en-IN', {
                            day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
