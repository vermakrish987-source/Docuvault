import React, { useState, useEffect } from 'react';
import { FileText, Eye, Download, ShieldCheck } from 'lucide-react';
import api from '../services/api';

export default function SharedWithMeList({ onView, onDownload }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSharedDocs();
  }, []);

  const fetchSharedDocs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/share/shared-with-me');
      setDocuments(res.data.documents || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-900/30">
        <div className="text-xs text-zinc-500 animate-pulse">Loading shared documents...</div>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 rounded-xl border border-zinc-800/80 bg-zinc-900/30">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-800 text-zinc-500 mb-3">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <p className="text-xs font-medium text-zinc-300">No documents shared with you</p>
        <p className="text-[11px] text-zinc-500 mt-1">When other registered users grant access to their files, they will appear here</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-zinc-800 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            <th className="px-6 py-3.5">Name</th>
            <th className="px-6 py-3.5">Owner</th>
            <th className="px-6 py-3.5">Size</th>
            <th className="px-6 py-3.5">Permission</th>
            <th className="px-6 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60 text-xs">
          {documents.map((doc) => (
            <tr key={doc._id} className="transition-colors hover:bg-zinc-800/30">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-teal-400 shrink-0" />
                  <div className="truncate max-w-xs">
                    <span className="font-medium text-zinc-200 block truncate">{doc.title}</span>
                    <span className="text-[10px] text-zinc-500 block truncate">{doc.originalName}</span>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 text-zinc-300">
                {doc.owner?.name || doc.owner?.email || 'Unknown'}
              </td>
              <td className="px-6 py-4 font-mono text-[11px] text-zinc-400">
                {formatBytes(doc.fileSize)}
              </td>
              <td className="px-6 py-4">
                <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-medium border ${
                  doc.permission === 'download'
                    ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                    : 'border-amber-500/20 bg-amber-500/10 text-amber-400'
                }`}>
                  {doc.permission === 'download' ? 'Download & View' : 'View Only'}
                </span>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-1.5 text-zinc-400">
                  <button
                    onClick={() => onView(doc)}
                    title="View Document"
                    className="rounded-lg p-1.5 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  {doc.permission === 'download' && (
                    <button
                      onClick={() => onDownload(doc._id, doc.originalName)}
                      title="Download Document"
                      className="rounded-lg p-1.5 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
