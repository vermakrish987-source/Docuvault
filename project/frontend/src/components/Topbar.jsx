import React from 'react';
import { Search } from 'lucide-react';

export default function Topbar({ searchQuery, setSearchQuery, user }) {
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-zinc-800/80 px-8 bg-zinc-900/30 backdrop-blur-md">
      <div className="relative w-96">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          placeholder="Search documents by title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 py-2 pl-9 pr-4 text-xs text-zinc-100 placeholder-zinc-500 transition-colors focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
        />
      </div>

      <div className="flex items-center gap-3">
        <div className="flex flex-col text-right">
          <div className="flex items-center justify-end gap-1.5">
            <span className="text-xs font-medium text-zinc-200">{user?.name || 'User'}</span>
            {user?.username && (
              <span className="rounded bg-teal-500/10 px-1.5 py-0.5 text-[10px] font-mono font-medium text-teal-300 border border-teal-500/20">
                @{user.username}
              </span>
            )}
          </div>
          <span className="text-[10px] text-zinc-500">{user?.email || ''}</span>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-400 to-emerald-400 text-xs font-bold text-zinc-950 shadow-md shadow-teal-500/20">
          {getInitials(user?.name)}
        </div>
      </div>
    </header>
  );
}
