import React from 'react';
import { BookOpen, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-800/80 bg-slate-950/80 py-12 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold text-slate-100">Blueprint Library</span>
          </div>
          <p className="text-sm text-slate-400 max-w-sm">
            A premium digital reading experience built for high-performance reading, chapter progression tracking, and seamless cross-device synchronization.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">Navigation</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/books" className="hover:text-violet-400 transition-colors">Catalog</Link></li>
            <li><Link to="/continue-reading" className="hover:text-violet-400 transition-colors">Continue Reading</Link></li>
            <li><Link to="/bookmarks" className="hover:text-violet-400 transition-colors">Bookmarks</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">Account</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/login" className="hover:text-violet-400 transition-colors">Sign In</Link></li>
            <li><Link to="/register" className="hover:text-violet-400 transition-colors">Create Account</Link></li>
            <li><Link to="/profile" className="hover:text-violet-400 transition-colors">Profile Settings</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
        <p>© {new Date().getFullYear()} Blueprint Library. All rights reserved.</p>
        <p className="flex items-center gap-1">
          Designed with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for readers worldwide.
        </p>
      </div>
    </footer>
  );
};
