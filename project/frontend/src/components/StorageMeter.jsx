import React from 'react';

export default function StorageMeter({ usedBytes = 0, limitBytes = 10737418240 }) {
  const safeUsed = Math.max(0, Number(usedBytes) || 0);
  const safeLimit = Math.max(1, Number(limitBytes) || 10737418240);

  const formatStorage = (bytes) => {
    if (!bytes || bytes <= 0) return '0 MB';
    const mb = bytes / (1024 * 1024);
    if (mb < 0.1) return `${(bytes / 1024).toFixed(0)} KB`;
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(2)} GB`;
  };

  const limitGB = (safeLimit / (1024 * 1024 * 1024)).toFixed(0);
  const rawPercentage = (safeUsed / safeLimit) * 100;
  const percentage = Math.min(100, rawPercentage);

  const displayPercent = () => {
    if (safeUsed === 0) return '0%';
    if (percentage < 0.1) return '< 0.1%';
    if (percentage < 1) return `${percentage.toFixed(1)}%`;
    return `${Math.round(percentage)}%`;
  };

  // Provide at least a small visible indicator if any bytes are stored so slider visibly shifts
  const barWidth = safeUsed > 0 ? Math.min(100, Math.max(1.5, percentage)) : 0;

  const getBarColor = () => {
    if (percentage > 90) return 'bg-rose-500 shadow-sm shadow-rose-500/50';
    if (percentage > 70) return 'bg-amber-500 shadow-sm shadow-amber-500/50';
    return 'bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 shadow-sm shadow-teal-500/50';
  };

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-3.5 shadow-sm">
      <div className="flex items-center justify-between text-xs mb-2">
        <span className="text-zinc-400 font-medium">Storage Quota</span>
        <span className="font-mono text-[11px] text-zinc-300 font-semibold">{displayPercent()}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
        <div
          className={`h-full transition-all duration-500 rounded-full ${getBarColor()}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
      <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono">
        <span className="text-zinc-300 font-medium">{formatStorage(safeUsed)} used</span>
        <span className="text-zinc-500">{limitGB} GB max</span>
      </div>
    </div>
  );
}
