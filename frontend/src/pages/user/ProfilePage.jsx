import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Mail, ShieldCheck, BookOpen, Clock, Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ProfilePage = () => {
  const { user, isAdmin } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header */}
      <div className="glass-card rounded-3xl p-8 border border-slate-800 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left relative overflow-hidden">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center text-3xl font-extrabold shadow-xl shadow-violet-500/30 shrink-0">
          {user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
        </div>

        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">{user.full_name}</h1>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                isAdmin
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                  : 'bg-violet-600/20 text-violet-300 border-violet-500/30'
              }`}
            >
              {user.role || 'READER'}
            </span>
          </div>

          <p className="text-sm text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
            <Mail className="w-4 h-4 text-violet-400" /> {user.email}
          </p>
        </div>
      </div>

      {/* Account Details & Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/continue-reading"
          className="glass-card rounded-2xl p-6 border border-slate-800 hover:border-violet-500/40 transition-all space-y-3 group"
        >
          <div className="w-10 h-10 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-100 group-hover:text-violet-300 transition-colors">
            Continue Reading
          </h3>
          <p className="text-xs text-slate-400">View and resume your active reading sessions.</p>
        </Link>

        <Link
          to="/bookmarks"
          className="glass-card rounded-2xl p-6 border border-slate-800 hover:border-amber-500/40 transition-all space-y-3 group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Bookmark className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
            Saved Bookmarks
          </h3>
          <p className="text-xs text-slate-400">Access your saved chapter highlights and notes.</p>
        </Link>

        <Link
          to="/books"
          className="glass-card rounded-2xl p-6 border border-slate-800 hover:border-emerald-500/40 transition-all space-y-3 group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <BookOpen className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-100 group-hover:text-emerald-300 transition-colors">
            Browse Catalog
          </h3>
          <p className="text-xs text-slate-400">Discover new blueprint books and categories.</p>
        </Link>
      </div>

      {isAdmin && (
        <div className="glass-card rounded-3xl p-6 border border-amber-500/30 bg-amber-500/5 space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <ShieldCheck className="w-5 h-5" /> Administrative Controls Available
          </div>
          <p className="text-xs text-slate-300">
            Your account has administrative privileges. You can manage books, categories, and chapter content via the Admin Panel.
          </p>
          <Link
            to="/admin"
            className="inline-block px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all"
          >
            Open Admin Dashboard
          </Link>
        </div>
      )}
    </div>
  );
};
