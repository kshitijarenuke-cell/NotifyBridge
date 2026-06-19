/**
 * pages/QueueMonitor.jsx
 * Live view of the in-memory notification queue, auto-refreshing every 3 seconds.
 * Shows FIFO position, status, and simulated retry attempts for failed items.
 */

import { useEffect, useState, useRef } from 'react';
import { ListOrdered, RefreshCw, Wifi, WifiOff, Inbox } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import api from '../hooks/useApi';

export default function QueueMonitor() {
  const [queue, setQueue]       = useState([]);
  const [live, setLive]         = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const intervalRef = useRef(null);

  const fetchQueue = async () => {
    try {
      const res = await api.get('/queue');
      setQueue(res.data);
      setLastUpdate(new Date());
    } catch (err) {
      console.error('Queue fetch error:', err);
    }
  };

  useEffect(() => {
    fetchQueue();
    if (live) {
      intervalRef.current = setInterval(fetchQueue, 3000);
    }
    return () => clearInterval(intervalRef.current);
  }, [live]);

  const toggleLive = () => {
    if (live) {
      clearInterval(intervalRef.current);
    } else {
      intervalRef.current = setInterval(fetchQueue, 3000);
      fetchQueue();
    }
    setLive(prev => !prev);
  };

  const fmt = (date) => {
    if (!date) return '';
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const statusOrder = { processing: 0, waiting: 1, delivered: 2, failed: 3 };
  const sorted = [...queue].sort((a, b) => (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9));

  return (
    <div>
      <div className="page-header flex items-center justify-between">
        <div>
          <h1 className="page-title">Queue Monitor</h1>
          <p className="page-subtitle">
            Real-time FIFO processing queue
            {lastUpdate && (
              <span className="ml-2 text-slate-400">· Updated {fmt(lastUpdate)}</span>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={toggleLive} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
            live ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}>
            {live ? <Wifi size={15} /> : <WifiOff size={15} />}
            {live ? 'Live' : 'Paused'}
          </button>
          <button onClick={fetchQueue} className="btn-secondary text-sm">
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-6">
        {[
          { status: 'processing', desc: 'Currently being delivered' },
          { status: 'waiting',    desc: 'Queued, awaiting its turn' },
          { status: 'delivered',  desc: 'Successfully delivered' },
          { status: 'failed',     desc: 'All retries exhausted' },
        ].map(({ status, desc }) => (
          <div key={status} className="glass-card px-4 py-2 flex items-center gap-2 text-xs text-slate-500">
            <StatusBadge status={status} />
            <span>— {desc}</span>
          </div>
        ))}
      </div>

      {/* Queue table */}
      <div className="glass-card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700 flex items-center gap-2">
            <ListOrdered size={16} className="text-blue-600" />
            Processing Queue
          </h2>
          <span className={`text-xs font-medium px-3 py-1 rounded-full ${
            queue.length > 0 ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
          }`}>
            {queue.length} item{queue.length !== 1 ? 's' : ''}
          </span>
        </div>

        {sorted.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Inbox size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-medium text-slate-500">Queue is empty</p>
            <p className="text-sm mt-1">Send a notification to see it appear here</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-20">Position</th>
                  <th>Notification</th>
                  <th>Platform</th>
                  <th>Status</th>
                  <th>Delivery Hint</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((item, i) => (
                  <tr key={item.notification_id} className={item.status === 'processing' ? 'bg-amber-50/50' : ''}>
                    <td className="text-center">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                        item.status === 'processing'
                          ? 'bg-amber-100 text-amber-700 animate-pulse'
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {i + 1}
                      </span>
                    </td>
                    <td>
                      <p className="font-medium text-slate-800">{item.title}</p>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">{item.notification_id?.slice(-10)}</p>
                    </td>
                    <td>
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium uppercase">
                        {item.platform || '—'}
                      </span>
                    </td>
                    <td><StatusBadge status={item.status} /></td>
                    <td className="text-xs text-slate-400">
                      {item.status === 'processing' && (
                        <span className="text-amber-600 font-medium animate-pulse-dot">Attempting delivery…</span>
                      )}
                      {item.status === 'waiting' && 'Will process after current item'}
                      {item.status === 'delivered' && '✓ Delivered successfully'}
                      {item.status === 'failed' && '✗ All 3 retries failed'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Retry info card */}
      <div className="glass-card p-5 mt-4">
        <h3 className="font-semibold text-slate-700 mb-3 text-sm">⚙️ Queue & Retry Logic</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          {[
            { label: 'Queue Type', value: 'FIFO (First In, First Out)' },
            { label: 'Processing', value: '~2 seconds per notification' },
            { label: 'Max Retries', value: '3 attempts before marking Failed' },
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-50 rounded-xl p-3">
              <p className="text-xs text-slate-400 mb-1">{label}</p>
              <p className="font-medium text-slate-700">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
