import React, { useState, useEffect } from 'react';
import { X, Download, ExternalLink, FileText, AlertCircle, FileCode, Folder, Image as ImageIcon, Loader2 } from 'lucide-react';
import api from '../services/api';

export default function PreviewModal({ isOpen, onClose, document: doc, onDownload }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [blobUrl, setBlobUrl] = useState(null);
  const [textContent, setTextContent] = useState('');

  useEffect(() => {
    if (!isOpen || !doc?._id) {
      setBlobUrl(null);
      setTextContent('');
      setError('');
      return;
    }

    let active = true;
    let objectUrl = null;

    const ext = (doc.extension || '').toLowerCase();
    const isOffice = ['docx', 'doc', 'xlsx', 'xls', 'pptx', 'ppt', 'zip', 'rar', '7z', 'tar', 'gz'].includes(ext);

    // If it's an office binary document, we don't attempt in-browser rendering
    if (isOffice) {
      setLoading(false);
      setBlobUrl(null);
      setTextContent('');
      return;
    }

    const fetchPreview = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/documents/${doc._id}/view`, {
          responseType: 'blob'
        });
        if (!active) return;

        const mime = res.headers['content-type'] || doc.mimeType || 'application/octet-stream';
        const blob = new Blob([res.data], { type: mime });
        objectUrl = window.URL.createObjectURL(blob);
        setBlobUrl(objectUrl);

        if (mime.startsWith('text/') || ['txt', 'csv', 'json', 'md', 'log', 'js', 'html', 'css'].includes(ext)) {
          const text = await blob.text();
          if (active) setTextContent(text);
        }
      } catch (err) {
        console.error('Preview error:', err);
        if (active) {
          setError(err.response?.data?.message || 'Failed to load preview');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchPreview();

    return () => {
      active = false;
      if (objectUrl) {
        window.URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isOpen, doc?._id]);

  if (!isOpen || !doc) return null;

  const ext = (doc.extension || '').toLowerCase();
  const isImage = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(ext) || (doc.mimeType && doc.mimeType.startsWith('image/'));
  const isPdf = ext === 'pdf' || doc.mimeType === 'application/pdf';
  const isText = ['txt', 'csv', 'json', 'md', 'log', 'js', 'html', 'css'].includes(ext) || (doc.mimeType && doc.mimeType.startsWith('text/'));
  const isWord = ['doc', 'docx'].includes(ext);
  const isExcel = ['xls', 'xlsx'].includes(ext);

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const handleOpenExternal = () => {
    if (blobUrl) {
      window.open(blobUrl, '_blank');
    } else {
      const token = sessionStorage.getItem('token');
      const url = `/api/documents/${doc._id}/view${token ? `?token=${encodeURIComponent(token)}` : ''}`;
      window.open(url, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative flex flex-col w-full max-w-4xl max-h-[90vh] rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4 bg-zinc-900/90">
          <div className="flex items-center gap-3 truncate mr-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400 shrink-0">
              {isImage ? <ImageIcon className="h-5 w-5" /> : isText ? <FileCode className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
            </div>
            <div className="truncate">
              <h3 className="text-sm font-semibold text-zinc-100 truncate">{doc.title}</h3>
              <p className="text-[11px] text-zinc-400 truncate">{doc.originalName} • {formatBytes(doc.fileSize)} • {doc.category}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(isPdf || isImage || blobUrl) && (
              <button
                onClick={handleOpenExternal}
                title="Open in new window"
                className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-700 hover:text-zinc-100 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Tab</span>
              </button>
            )}

            <button
              onClick={() => onDownload(doc._id, doc.originalName)}
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-teal-500 to-emerald-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:from-teal-400 hover:to-emerald-400 transition-all shadow-sm shadow-teal-500/20"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>

            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-auto p-6 bg-zinc-950/60 flex items-center justify-center min-h-[350px]">
          {loading ? (
            <div className="flex flex-col items-center gap-3 text-zinc-500">
              <Loader2 className="h-8 w-8 animate-spin text-teal-400" />
              <p className="text-xs">Loading document preview...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-2 text-rose-400 max-w-md text-center p-6 rounded-xl border border-rose-500/20 bg-rose-500/5">
              <AlertCircle className="h-8 w-8 text-rose-500" />
              <p className="text-xs font-semibold">{error}</p>
              <p className="text-[11px] text-zinc-400 mt-1">Try downloading the document to view it on your device.</p>
            </div>
          ) : isPdf && blobUrl ? (
            <iframe
              src={blobUrl}
              title={doc.title}
              className="w-full h-[65vh] rounded-xl border border-zinc-800 bg-zinc-900"
            />
          ) : isImage && blobUrl ? (
            <div className="flex items-center justify-center w-full h-full max-h-[65vh]">
              <img
                src={blobUrl}
                alt={doc.title}
                className="max-h-[65vh] max-w-full rounded-xl object-contain shadow-2xl border border-zinc-800"
              />
            </div>
          ) : isText ? (
            <pre className="w-full max-h-[65vh] overflow-auto rounded-xl border border-zinc-800 bg-zinc-900/90 p-5 font-mono text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap">
              {textContent || 'Empty document content.'}
            </pre>
          ) : (
            <div className="flex flex-col items-center text-center max-w-md p-8 rounded-2xl border border-zinc-800 bg-zinc-900/50 shadow-inner">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 mb-4 shadow-lg shadow-teal-500/5">
                <Folder className="h-8 w-8" />
              </div>
              <h4 className="text-sm font-semibold text-zinc-200">{doc.originalName}</h4>
              <p className="text-xs text-zinc-400 mt-1">
                {isWord
                  ? 'Microsoft Word Document (.docx)'
                  : isExcel
                  ? 'Microsoft Excel Spreadsheet (.xlsx)'
                  : `${doc.extension?.toUpperCase()} File`}
              </p>
              <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 text-[11px] text-zinc-400 space-y-1 text-left w-full">
                <div className="flex justify-between">
                  <span className="text-zinc-500">File Category:</span>
                  <span className="text-zinc-300 font-medium">{doc.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">File Size:</span>
                  <span className="text-zinc-300 font-mono">{formatBytes(doc.fileSize)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Preview Support:</span>
                  <span className="text-amber-400 font-medium">Download required for Office binaries</span>
                </div>
              </div>

              <p className="text-[11px] text-zinc-400 mt-4 leading-relaxed">
                Web browsers do not have a built-in renderer for Microsoft Word/Office binary files. Click below to download and open it in Word.
              </p>

              <button
                onClick={() => onDownload(doc._id, doc.originalName)}
                className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-6 py-2.5 text-xs font-bold text-zinc-950 shadow-lg shadow-teal-500/25 hover:from-teal-400 hover:to-emerald-400 transition-all active:scale-95"
              >
                <Download className="h-4 w-4" />
                <span>Download & Open in Word</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
