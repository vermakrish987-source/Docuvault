import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import CategoryCards from './components/CategoryCards';
import DocumentList from './components/DocumentList';
import SharedWithMeList from './components/SharedWithMeList';
import UploadModal from './components/UploadModal';
import ShareModal from './components/ShareModal';
import ActivityLogModal from './components/ActivityLogModal';
import AuthLanding from './components/AuthLanding';
import PublicShareView from './components/PublicShareView';
import PreviewModal from './components/PreviewModal';
import api from './services/api';

export default function App() {
  const { user, loading: authLoading, logout, refreshUser } = useAuth();

  const [currentView, setCurrentView] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [documents, setDocuments] = useState([]);
  const [storageStats, setStorageStats] = useState(null);
  const [loadingDocs, setLoadingDocs] = useState(false);

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isActivityOpen, setIsActivityOpen] = useState(false);
  const [selectedDocForShare, setSelectedDocForShare] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  const shareTokenMatch = window.location.pathname.match(/^\/share\/([^/]+)$/);
  const publicShareToken = shareTokenMatch ? shareTokenMatch[1] : null;

  const userId = user?.id || user?._id;

  useEffect(() => {
    if (userId && currentView === 'all') {
      fetchDocuments();
      fetchStorageStats();
    }
  }, [userId, selectedCategory, searchQuery, currentView]);

  useEffect(() => {
    if (currentView === 'activity') {
      setIsActivityOpen(true);
    }
  }, [currentView]);

  const fetchDocuments = async () => {
    setLoadingDocs(true);
    try {
      const params = {};
      if (selectedCategory !== 'all') params.category = selectedCategory;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.get('/documents', { params });
      setDocuments(res.data.documents || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDocs(false);
    }
  };

  const fetchStorageStats = async () => {
    try {
      const res = await api.get('/documents/stats');
      setStorageStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleView = async (docOrId) => {
    let docObj = null;
    if (typeof docOrId === 'object' && docOrId !== null) {
      docObj = docOrId;
    } else {
      docObj = documents.find(d => d._id === docOrId) || null;
      if (!docObj) {
        try {
          const res = await api.get(`/documents/${docOrId}`);
          docObj = res.data.document;
        } catch (e) {
          docObj = { _id: docOrId, title: 'Document', originalName: 'document' };
        }
      }
    }
    setPreviewDoc(docObj);
    setIsPreviewOpen(true);
  };

  const handleDownload = async (docId, originalName) => {
    try {
      const res = await api.get(`/documents/${docId}/download`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', originalName || 'document');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Blob download failed, trying direct link:', err);
      const token = sessionStorage.getItem('token');
      if (token) {
        window.location.href = `/api/documents/${docId}/download?token=${encodeURIComponent(token)}`;
      } else {
        alert(err.response?.data?.message || 'Failed to download document');
      }
    }
  };

  const handleOpenShare = (doc) => {
    setSelectedDocForShare(doc);
    setIsShareOpen(true);
  };

  const handleDelete = async (docId) => {
    if (!window.confirm('Are you sure you want to permanently delete this document?')) return;
    try {
      await api.delete(`/documents/${docId}`);
      fetchDocuments();
      fetchStorageStats();
      refreshUser();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  if (publicShareToken) {
    return <PublicShareView token={publicShareToken} />;
  }

  if (authLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 text-xs text-zinc-500">
        Initializing Vault session...
      </div>
    );
  }

  if (!user) {
    return <AuthLanding />;
  }

  const currentUsed = storageStats?.usedBytes ?? storageStats?.usedStorage ?? user?.usedStorage ?? 0;
  const currentLimit = storageStats?.limitBytes ?? storageStats?.storageLimit ?? user?.storageLimit ?? 10737418240;
  const remainingStorageBytes = Math.max(0, currentLimit - currentUsed);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 font-sans text-zinc-100 antialiased">
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        setSelectedCategory={setSelectedCategory}
        onOpenUpload={() => setIsUploadOpen(true)}
        user={user}
        storageStats={storageStats}
        onLogout={logout}
      />

      <main className="flex flex-1 flex-col overflow-hidden">
        <Topbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          user={user}
        />

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {currentView === 'all' && (
            <>
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold tracking-wide text-zinc-200">
                    Smart Categorization
                  </h2>
                  <span className="text-xs text-zinc-500">Auto-sorted by file format</span>
                </div>
                <CategoryCards
                  stats={storageStats?.breakdown}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                />
              </section>

              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold tracking-wide text-zinc-200">
                    {selectedCategory === 'all' ? 'All Stored Documents' : `${selectedCategory} Files`}
                  </h2>
                  {selectedCategory !== 'all' && (
                    <button
                      onClick={() => setSelectedCategory('all')}
                      className="text-xs font-medium text-teal-400 hover:text-teal-300"
                    >
                      Clear Category Filter
                    </button>
                  )}
                </div>
                <DocumentList
                  documents={documents}
                  loading={loadingDocs}
                  onView={handleView}
                  onDownload={handleDownload}
                  onShare={handleOpenShare}
                  onDelete={handleDelete}
                />
              </section>
            </>
          )}

          {currentView === 'shared' && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold tracking-wide text-zinc-200">
                  Documents Shared With Me
                </h2>
                <span className="text-xs text-zinc-500">Files granted by other members</span>
              </div>
              <SharedWithMeList
                onView={handleView}
                onDownload={handleDownload}
              />
            </section>
          )}
        </div>
      </main>

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={async () => {
          await fetchDocuments();
          await fetchStorageStats();
          if (refreshUser) await refreshUser();
        }}
        remainingStorageBytes={remainingStorageBytes}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => {
          setIsShareOpen(false);
          setSelectedDocForShare(null);
        }}
        document={selectedDocForShare}
        onUpdated={() => {
          fetchDocuments();
        }}
      />

      <ActivityLogModal
        isOpen={isActivityOpen}
        onClose={() => {
          setIsActivityOpen(false);
          if (currentView === 'activity') setCurrentView('all');
        }}
      />

      <PreviewModal
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewDoc(null);
        }}
        document={previewDoc}
        onDownload={handleDownload}
      />
    </div>
  );
}
