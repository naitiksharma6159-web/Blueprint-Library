import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getBooksApi } from '../../api/books';
import { getCategoriesApi } from '../../api/categories';
import { getAdminUsersApi } from '../../api/admin';
import { ShieldCheck, BookOpen, Layers, FileText, Users, ArrowRight } from 'lucide-react';

export const AdminDashboardPage = () => {
  const [booksCount, setBooksCount] = useState(0);
  const [categoriesCount, setCategoriesCount] = useState(0);
  const [usersCount, setUsersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const [bData, cData, uData] = await Promise.all([
          getBooksApi({ limit: 100 }),
          getCategoriesApi(),
          getAdminUsersApi()
        ]);
        setBooksCount(bData.length);
        setCategoriesCount(cData.length);
        setUsersCount(uData.length);
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner */}
      <div className="glass-card rounded-3xl p-8 border border-amber-500/30 bg-amber-500/5 space-y-3">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" /> Admin Console
        </div>
        <h1 className="text-3xl font-extrabold text-slate-100">Management Dashboard</h1>
        <p className="text-sm text-slate-400 max-w-xl">
          Manage system categories, publish books, monitor logged in users with emails, and configure chapter content.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Registered Users</span>
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-slate-100">{loading ? '...' : usersCount}</p>
          <Link
            to="/admin/users"
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
          >
            View Users & Emails <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Total Books</span>
            <div className="w-10 h-10 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-slate-100">{loading ? '...' : booksCount}</p>
          <Link
            to="/admin/books"
            className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
          >
            Manage Books <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Categories</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-slate-100">{loading ? '...' : categoriesCount}</p>
          <Link
            to="/admin/categories"
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
          >
            Manage Categories <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Chapters</span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-slate-100">Content</p>
          <Link
            to="/admin/chapters"
            className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
          >
            Manage Chapters <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Quick Navigation Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link
          to="/admin/users"
          className="glass-card rounded-2xl p-6 border border-slate-800 hover:border-blue-500/40 transition-all space-y-3"
        >
          <h3 className="text-lg font-bold text-slate-100">Users & Login Activity</h3>
          <p className="text-xs text-slate-400">Track all logged in & registered users, view emails, roles & timestamps.</p>
        </Link>

        <Link
          to="/admin/categories"
          className="glass-card rounded-2xl p-6 border border-slate-800 hover:border-emerald-500/40 transition-all space-y-3"
        >
          <h3 className="text-lg font-bold text-slate-100">Categories Management</h3>
          <p className="text-xs text-slate-400">Add, edit, or remove book classification categories.</p>
        </Link>

        <Link
          to="/admin/books"
          className="glass-card rounded-2xl p-6 border border-slate-800 hover:border-violet-500/40 transition-all space-y-3"
        >
          <h3 className="text-lg font-bold text-slate-100">Books Management</h3>
          <p className="text-xs text-slate-400">Create new titles, set cover URLs, publish/feature status.</p>
        </Link>

        <Link
          to="/admin/chapters"
          className="glass-card rounded-2xl p-6 border border-slate-800 hover:border-amber-500/40 transition-all space-y-3"
        >
          <h3 className="text-lg font-bold text-slate-100">Chapters Management</h3>
          <p className="text-xs text-slate-400">Write chapter content and toggle free vs premium locks.</p>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
