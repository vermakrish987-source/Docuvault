import React from 'react';
import { FileText, Eye, Download, Share2, Trash2 } from 'lucide-react';

export default function DocumentList({
  documents,
  loading,
  onView,
  onDownload,
  onShare,
  onDelete
}) {
  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const d = new Date(dateString);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-900/30">
        <div className="text-xs text-zinc-500 animate-pulse">Loading documents...</div>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 rounded-xl border border-zinc-800/80 bg-zinc-900/30">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-800 text-zinc-500 mb-3">
          <FileText className="h-6 w-6" />
        </div>
        <p className="text-xs font-medium text-zinc-300">No documents found</p>
        <p className="text-[11px] text-zinc-500 mt-1">Upload a file or choose another category filter</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/40 backdrop-blur-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-zinc-800 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            <th className="px-6 py-3.5">Name</th>
            <th className="px-6 py-3.5">Category</th>
            <th className="px-6 py-3.5">Size</th>
            <th className="px-6 py-3.5">Uploaded</th>
            <th className="px-6 py-3.5">Access</th>
            <th className="px-6 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60 text-xs">
          {documents.map((doc) => {
            const isShared = (doc.sharedWith && doc.sharedWith.length > 0) || doc.shareableLink?.isActive;

            return (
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
                <td className="px-6 py-4">
                  <span className="inline-flex items-center rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                    {doc.category}
                  </span>
                </td>
                <td className="px-6 py-4 font-mono text-[11px] text-zinc-400">
                  {formatBytes(doc.fileSize)}
                </td>
                <td className="px-6 py-4 text-zinc-400">
                  {formatDate(doc.createdAt)}
                </td>
                <td className="px-6 py-4">
                  {isShared ? (
                    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium border border-teal-500/20 bg-teal-500/10 text-teal-300">
                      <Share2 className="h-2.5 w-2.5" />
                      Shared
                    </span>
                  ) : (
                    <span className="text-zinc-500 text-[11px]">Private</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1.5 text-zinc-400">
                    <button
                      onClick={() => onView(doc)}
                      title="View Document"
                      className="rounded-lg p-1.5 hover:bg-zinc-800 hover:text-teal-400 transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDownload(doc._id, doc.originalName)}
                      title="Download Document"
                      className="rounded-lg p-1.5 hover:bg-zinc-800 hover:text-teal-400 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onShare(doc)}
                      title="Manage Sharing"
                      className="rounded-lg p-1.5 hover:bg-zinc-800 hover:text-teal-400 transition-colors"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(doc._id)}
                      title="Delete"
                      className="rounded-lg p-1.5 hover:bg-zinc-800 hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
