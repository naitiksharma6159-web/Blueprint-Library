import React from 'react';

export const LoadingSkeleton = ({ type = 'card', count = 3 }) => {
  const items = Array.from({ length: count });

  if (type === 'reader') {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6 animate-pulse">
        <div className="h-8 bg-slate-800 rounded-lg w-3/4"></div>
        <div className="h-4 bg-slate-800 rounded w-1/4"></div>
        <div className="space-y-4 pt-6">
          <div className="h-4 bg-slate-800 rounded w-full"></div>
          <div className="h-4 bg-slate-800 rounded w-5/6"></div>
          <div className="h-4 bg-slate-800 rounded w-4/6"></div>
          <div className="h-4 bg-slate-800 rounded w-full"></div>
        </div>
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="w-full space-y-4 animate-pulse">
        <div className="h-12 bg-slate-800 rounded-xl w-full"></div>
        {items.map((_, idx) => (
          <div key={idx} className="h-16 bg-slate-800/60 rounded-xl w-full"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
      {items.map((_, idx) => (
        <div key={idx} className="glass-card rounded-2xl p-5 border border-slate-800 space-y-4">
          <div className="h-48 bg-slate-800 rounded-xl w-full"></div>
          <div className="h-6 bg-slate-800 rounded w-3/4"></div>
          <div className="h-4 bg-slate-800 rounded w-1/2"></div>
        </div>
      ))}
    </div>
  );
};
