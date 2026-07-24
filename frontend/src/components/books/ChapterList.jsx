import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, Unlock, PlayCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const ChapterList = ({ bookId, chapters = [] }) => {
  const { user } = useAuth();

  return (
    <div className="space-y-3">
      {chapters.map((chapter) => {
        const canAccess = chapter.is_free || !!user;

        return (
          <div
            key={chapter.id}
            className="glass-card rounded-xl p-4 flex items-center justify-between border border-slate-800 hover:border-slate-700 transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                chapter.is_free
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
              }`}>
                {chapter.chapter_number}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-200 group-hover:text-violet-300 transition-colors">
                  {chapter.title}
                </h4>
                <div className="flex items-center gap-2 mt-0.5">
                  {chapter.is_free ? (
                    <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                      <Unlock className="w-3 h-3" /> Free Chapter
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-violet-400 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Premium Chapter
                    </span>
                  )}
                </div>
              </div>
            </div>

            <Link
              to={`/books/${bookId}/read/${chapter.chapter_number}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                canAccess
                  ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-500/20'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              <PlayCircle className="w-3.5 h-3.5" /> Read
            </Link>
          </div>
        );
      })}
    </div>
  );
};
