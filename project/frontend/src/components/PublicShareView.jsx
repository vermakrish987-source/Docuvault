import React, { useState, useEffect } from 'react';
import { Shield, FileText, Download, Eye, AlertCircle } from 'lucide-react';
import axios from 'axios';

export default function PublicShareView({ token }) {
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSharedFile();
  }, [token]);

  const fetchSharedFile = async () => {
    try {
      const res = await axios.get(`/api/share/public/${token}`);
      setDoc(res.data.document);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load document');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    window.open(`/api/share/public/${token}/download`, '_blank');
  };

  const handleView = () => {
    window.open(`/api/share/public/${token}/view`, '_blank');
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 text-zinc-400 text-xs">
        Loading shared document...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/90 p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-emerald-400 text-zinc-950 shadow-xl shadow-teal-500/25 mb-3">
            <Shield className="h-6 w-6 stroke-[2.5]" />
          </div>
          <h1 className="text-lg font-bold text-zinc-100">DocuVault Secure Share</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Encrypted personal document transfer</p>
        </div>

        {error ? (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400">
                <FileText className="h-6 w-6" />
              </div>
              <div className="truncate">
                <h3 className="text-xs font-semibold text-zinc-200 truncate">{doc?.title}</h3>
                <p className="text-[11px] text-zinc-500 truncate">{doc?.originalName}</p>
                <div className="flex items-center gap-2 mt-1 text-[10px] text-zinc-400">
                  <span>{formatBytes(doc?.fileSize)}</span>
                  <span>•</span>
                  <span>{doc?.category}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleView}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-800/80 py-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 transition-colors"
              >
                <Eye className="h-4 w-4" />
                <span>View Online</span>
              </button>

              {doc?.permission === 'download' && (
                <button
                  onClick={handleDownload}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 py-2.5 text-xs font-bold text-zinc-950 hover:from-teal-400 hover:to-emerald-400 transition-all shadow-lg shadow-teal-500/20"
                >
                  <Download className="h-4 w-4" />
                  <span>Download</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
