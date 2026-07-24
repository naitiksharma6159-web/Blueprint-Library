import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Lock, Sparkles, LogIn, UserPlus, ArrowLeft } from 'lucide-react';

export const LockScreen = ({ chapterTitle, chapterNumber, bookId }) => {
  const location = useLocation();

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="glass-card max-w-lg w-full p-8 rounded-3xl text-center space-y-6 border border-violet-500/30 shadow-2xl relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-violet-600/30 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-indigo-600/30 rounded-full blur-3xl pointer-events-none"></div>

        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-xl shadow-violet-500/30">
          <Lock className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 text-xs font-bold uppercase tracking-wider border border-violet-500/30 inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Premium Locked Content
          </span>
          <h2 className="text-2xl font-extrabold text-slate-100">
            Chapter {chapterNumber}: {chapterTitle || 'Locked Chapter'}
          </h2>
          <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed">
            This chapter is reserved for authenticated members. Please sign in or create an account to unlock instant access.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            to="/login"
            state={{ from: location }}
            className="flex-1 py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25 transition-all"
          >
            <LogIn className="w-4 h-4" /> Sign In
          </Link>
          <Link
            to="/register"
            className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 border border-slate-700 transition-colors"
          >
            <UserPlus className="w-4 h-4" /> Create Account
          </Link>
        </div>

        <div className="pt-4 border-t border-slate-800">
          <Link
            to={`/books/${bookId}`}
            className="text-xs font-medium text-slate-400 hover:text-violet-400 inline-flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Table of Contents
          </Link>
        </div>
      </div>
    </div>
  );
};
