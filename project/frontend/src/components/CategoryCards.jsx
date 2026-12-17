import React from 'react';
import { FileText, Folder, FileSpreadsheet, Image as ImageIcon, Archive, Layers } from 'lucide-react';

const CATEGORY_META = [
  { name: 'PDFs', icon: FileText, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
  { name: 'Documents', icon: Folder, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  { name: 'Spreadsheets', icon: FileSpreadsheet, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  { name: 'Images', icon: ImageIcon, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  { name: 'Archives', icon: Archive, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
  { name: 'Others', icon: Layers, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' }
];

export default function CategoryCards({ stats, selectedCategory, onSelectCategory }) {
  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {CATEGORY_META.map((cat) => {
        const IconComponent = cat.icon;
        const catStat = stats?.[cat.name] || { count: 0, totalBytes: 0 };
        const isSelected = selectedCategory === cat.name;

        return (
          <div
            key={cat.name}
            onClick={() => onSelectCategory(isSelected ? 'all' : cat.name)}
            className={`group relative flex flex-col justify-between rounded-xl border p-4 transition-all duration-200 cursor-pointer ${
              isSelected
                ? 'border-teal-400 bg-teal-950/20 shadow-lg shadow-teal-500/10 ring-1 ring-teal-400'
                : 'border-zinc-800 bg-zinc-900/40 hover:-translate-y-0.5 hover:border-zinc-700 hover:bg-zinc-900/80 hover:shadow-lg hover:shadow-black/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg border ${cat.color}`}>
                <IconComponent className="h-5 w-5" />
              </div>
              <span className="text-[11px] font-mono text-zinc-500">
                {formatBytes(catStat.totalBytes)}
              </span>
            </div>
            <div className="mt-4">
              <h3 className={`text-xs font-medium transition-colors ${isSelected ? 'text-teal-300' : 'text-zinc-200 group-hover:text-teal-300'}`}>
                {cat.name}
              </h3>
              <p className="text-[11px] text-zinc-500 mt-0.5">{catStat.count} files</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
