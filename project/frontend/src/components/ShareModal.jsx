import React, { useState, useEffect } from 'react';
import { X, Share2, Link, UserPlus, Trash2, Check, Copy } from 'lucide-react';
import api from '../services/api';

export default function ShareModal({ isOpen, onClose, document, onUpdated }) {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [docDetails, setDocDetails] = useState(document);

  useEffect(() => {
    setDocDetails(document);
  }, [document]);

  if (!isOpen || !docDetails) return null;

  const handleShareUser = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setMessage('');

    try {
      const res = await api.post(`/share/${docDetails._id}/user`, {
        email: email.trim(),
        permission
      });
      setMessage(res.data.message);
      setEmail('');
      setDocDetails(prev => ({ ...prev, sharedWith: res.data.sharedWith }));
      if (onUpdated) onUpdated();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to share');
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (targetUserId) => {
    try {
      const res = await api.delete(`/share/${docDetails._id}/user/${targetUserId}`);
      setDocDetails(prev => ({ ...prev, sharedWith: res.data.sharedWith }));
      if (onUpdated) onUpdated();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to revoke');
    }
  };

  const handleGenerateLink = async () => {
    setLoading(true);
    try {
      const res = await api.post(`/share/${docDetails._id}/link`, {
        permission,
        expiresInDays: 7
      });
      setDocDetails(prev => ({ ...prev, shareableLink: res.data.shareableLink }));
      if (onUpdated) onUpdated();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to create link');
    } finally {
      setLoading(false);
    }
  };

  const handleDisableLink = async () => {
    try {
      await api.delete(`/share/${docDetails._id}/link`);
      setDocDetails(prev => ({
        ...prev,
        shareableLink: { ...prev.shareableLink, isActive: false }
      }));
      if (onUpdated) onUpdated();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to disable link');
    }
  };

  const shareableUrl = docDetails.shareableLink?.token
    ? `${window.location.origin}/share/${docDetails.shareableLink.token}`
    : '';

  const copyToClipboard = () => {
    if (!shareableUrl) return;
    navigator.clipboard.writeText(shareableUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-6">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400">
            <Share2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">Sharing & Access</h2>
            <p className="text-xs text-zinc-500 truncate max-w-xs">{docDetails.title}</p>
          </div>
        </div>

        {message && (
          <div className="rounded-lg border border-teal-500/30 bg-teal-500/10 p-3 text-xs text-teal-300">
            {message}
          </div>
        )}

        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
            <UserPlus className="h-3.5 w-3.5 text-teal-400" />
            Share with Registered User
          </h3>
          <form onSubmit={handleShareUser} className="flex gap-2">
            <input
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 py-2 px-3 text-xs text-zinc-100 placeholder-zinc-600 focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
            />
            <select
              value={permission}
              onChange={(e) => setPermission(e.target.value)}
              className="rounded-xl border border-zinc-800 bg-zinc-950 py-2 px-3 text-xs text-zinc-300 focus:border-teal-400 focus:outline-none"
            >
              <option value="view">View Only</option>
              <option value="download">Download</option>
            </select>
            <button
              type="submit"
              disabled={loading || !email}
              className="rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:from-teal-400 hover:to-emerald-400 disabled:opacity-50 transition-all shadow-md shadow-teal-500/20"
            >
              Share
            </button>
          </form>

          {docDetails.sharedWith && docDetails.sharedWith.length > 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-2 divide-y divide-zinc-800/60">
              {docDetails.sharedWith.map((s) => (
                <div key={s.user?._id || s.user} className="flex items-center justify-between py-2 px-2 text-xs">
                  <div>
                    <span className="font-medium text-zinc-200 block">{s.user?.email || s.user?.name || 'User'}</span>
                    <span className="text-[10px] text-zinc-500 uppercase">{s.permission} Access</span>
                  </div>
                  <button
                    onClick={() => handleRevoke(s.user?._id || s.user)}
                    className="p-1 text-zinc-500 hover:text-rose-400 transition-colors"
                    title="Revoke Access"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3 pt-3 border-t border-zinc-800">
          <h3 className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
            <Link className="h-3.5 w-3.5 text-teal-400" />
            Shareable Link
          </h3>

          {docDetails.shareableLink?.isActive ? (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareableUrl}
                  className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 py-2 px-3 text-xs text-zinc-300 font-mono focus:outline-none"
                />
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1.5 rounded-xl bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-700 transition-colors"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span>Access: {docDetails.shareableLink.permission === 'download' ? 'Download & View' : 'View Only'}</span>
                <button
                  onClick={handleDisableLink}
                  className="text-rose-400 hover:underline"
                >
                  Disable Link
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">No active public link for this file</span>
              <button
                onClick={handleGenerateLink}
                className="rounded-xl border border-zinc-800 bg-zinc-800/60 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 transition-colors"
              >
                Create Link
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
