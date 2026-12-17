import React from 'react';
import { Shield, UploadCloud, HardDrive, Share2, Clock, LogOut, Sun, Moon } from 'lucide-react';
import StorageMeter from './StorageMeter';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar({
  currentView,
  setCurrentView,
  setSelectedCategory,
  onOpenUpload,
  user,
  storageStats,
  onLogout
}) {
  const { theme, toggleTheme } = useTheme();

  const handleAllDocs = () => {
    setCurrentView('all');
    setSelectedCategory('all');
  };


  return (
    <aside className="flex w-64 flex-col border-r border-zinc-800/80 bg-zinc-900/50 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-6 border-b border-zinc-800/60">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-cyan-500 to-emerald-400 text-zinc-950 shadow-lg shadow-teal-500/20">
          <Shield className="h-5 w-5 stroke-[2.5]" />
        </div>
        <div>
          <h1 className="text-sm font-semibold tracking-wide bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
            DocuVault
          </h1>
          <p className="text-[10px] text-zinc-400 font-mono tracking-wider uppercase">Secure Enclave</p>
        </div>
      </div>

      <div className="p-4">
        <button
          onClick={onOpenUpload}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-2.5 text-xs font-bold text-zinc-950 transition-all duration-200 hover:from-teal-400 hover:to-emerald-400 hover:shadow-lg hover:shadow-teal-500/25 active:scale-[0.98]"
        >
          <UploadCloud className="h-4 w-4 stroke-[2.5]" />
          <span>Upload Document</span>
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2 text-xs font-medium">
        <button
          onClick={handleAllDocs}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
            currentView === 'all'
              ? 'bg-teal-500/10 text-teal-300 font-semibold border border-teal-500/20 shadow-sm'
              : 'text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200'
          }`}
        >
          <HardDrive className="h-4 w-4" />
          <span>All Documents</span>
        </button>
        <button
          onClick={() => setCurrentView('shared')}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
            currentView === 'shared'
              ? 'bg-teal-500/10 text-teal-300 font-semibold border border-teal-500/20 shadow-sm'
              : 'text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200'
          }`}
        >
          <Share2 className="h-4 w-4" />
          <span>Shared with Me</span>
        </button>
        <button
          onClick={() => setCurrentView('activity')}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
            currentView === 'activity'
              ? 'bg-teal-500/10 text-teal-300 font-semibold border border-teal-500/20 shadow-sm'
              : 'text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>Audit & Activity</span>
        </button>

        <div className="pt-2">
          <button
            type="button"
            id="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            className="group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium border transition-all duration-200 bg-zinc-800/30 border-zinc-800/80 text-zinc-300 hover:bg-zinc-800/70 hover:text-zinc-100 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-800 shadow-sm border border-zinc-700/60">
                {theme === 'dark' ? (
                  <Moon className="h-3.5 w-3.5 text-cyan-400 transition-transform duration-300 group-hover:-rotate-12" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-amber-500 transition-transform duration-300 group-hover:rotate-45" />
                )}
              </div>
              <div className="text-left">
                <span className="block text-[11px] font-semibold leading-tight">
                  {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                </span>
                <span className="block text-[9px] text-zinc-500 font-mono">
                  {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                </span>
              </div>
            </div>

            <div
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-300 p-0.5 ${
                theme === 'dark' ? 'bg-zinc-700' : 'bg-teal-500'
              }`}
            >
              <div
                className={`h-4 w-4 rounded-full bg-white shadow-md transform transition-transform duration-300 flex items-center justify-center ${
                  theme === 'dark' ? 'translate-x-0' : 'translate-x-4'
                }`}
              >
                {theme === 'dark' ? (
                  <Moon className="h-2.5 w-2.5 text-zinc-900" />
                ) : (
                  <Sun className="h-2.5 w-2.5 text-amber-500" />
                )}
              </div>
            </div>
          </button>
        </div>
      </nav>

      <div className="p-4 space-y-3">
        <StorageMeter
          usedBytes={storageStats?.usedBytes ?? storageStats?.usedStorage ?? user?.usedStorage ?? 0}
          limitBytes={storageStats?.limitBytes ?? storageStats?.storageLimit ?? user?.storageLimit ?? 10737418240}
        />
        <button
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 py-2 text-xs text-zinc-400 hover:bg-zinc-800/50 hover:text-rose-400 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
