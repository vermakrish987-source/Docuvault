import React, { useState, useEffect } from 'react';
import { X, Clock, UploadCloud, Download, Trash2, Share2, Eye } from 'lucide-react';
import api from '../services/api';

export default function ActivityLogModal({ isOpen, onClose }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchActivities();
    }
  }, [isOpen]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const res = await api.get('/activities?limit=40');
      setActivities(res.data.activities || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const getActionBadge = (action) => {
    switch (action) {
      case 'FILE_UPLOAD':
        return { label: 'Uploaded', color: 'text-teal-400 bg-teal-500/10 border-teal-500/20', icon: UploadCloud };
      case 'FILE_DOWNLOAD':
        return { label: 'Downloaded', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: Download };
      case 'FILE_VIEW':
        return { label: 'Viewed', color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20', icon: Eye };
      case 'FILE_DELETE':
        return { label: 'Deleted', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20', icon: Trash2 };
      case 'FILE_SHARE_USER':
      case 'LINK_SHARE_ENABLED':
        return { label: 'Shared', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', icon: Share2 };
      default:
        return { label: action, color: 'text-zinc-400 bg-zinc-800 border-zinc-700', icon: Clock };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Security & Activity Audit Logs</h2>
            <p className="text-xs text-zinc-500">Chronological history of file access and system events</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {loading ? (
            <div className="py-12 text-center text-xs text-zinc-500 animate-pulse">Loading activity records...</div>
          ) : activities.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-500">No activity recorded yet</div>
          ) : (
            <div className="space-y-2">
              {activities.map((act) => {
                const badge = getActionBadge(act.action);
                const Icon = badge.icon;
                return (
                  <div
                    key={act._id}
                    className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg border ${badge.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-medium text-zinc-200">
                          {act.details?.fileName || act.document?.title || 'System Operation'}
                        </div>
                        <div className="text-[11px] text-zinc-500 flex items-center gap-2 mt-0.5">
                          <span>{badge.label}</span>
                          {act.ipAddress && <span>• IP: {act.ipAddress}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500">
                      {formatDate(act.createdAt)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
