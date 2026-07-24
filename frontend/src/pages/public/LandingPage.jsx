import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getBooksApi } from '../../api/books';
import { getCategoriesApi } from '../../api/categories';
import { BookGrid } from '../../components/books/BookGrid';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import {
  Sparkles,
  BookOpen,
  Zap,
  ShieldCheck,
  Bookmark,
  ArrowRight,
  TrendingUp
} from 'lucide-react';

export const LandingPage = () => {
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [booksData, catData] = await Promise.all([
          getBooksApi({ limit: 6 }),
          getCategoriesApi()
        ]);
        setFeaturedBooks(booksData);
        setCategories(catData);
      } catch (error) {
        console.error('Failed to load landing page data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 pb-16 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-violet-600/30 to-indigo-600/30 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10 px-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-violet-500/30 text-violet-300 text-xs font-bold tracking-wide uppercase shadow-lg shadow-violet-500/10">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Next-Gen Ebook Platform
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-100 leading-[1.15]">
            Master High-Leverage Skills with{' '}
            <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              Precision Reading
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Access curated business playbooks, tech blueprints, and interactive chapter progress tracking. Read free previews or unlock full access.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/books"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-base shadow-xl shadow-violet-500/30 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
            >
              Explore Catalog <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl glass hover:bg-slate-800 text-slate-200 font-bold text-base border border-slate-700 flex items-center justify-center gap-2 transition-colors"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card rounded-3xl p-8 border border-slate-800 space-y-4 hover:border-violet-500/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-violet-600/20 text-violet-400 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-100">Instant Reading Sync</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Auto-save scroll progress down to the percentage across all your devices. Never lose your reading spot again.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-8 border border-slate-800 space-y-4 hover:border-violet-500/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-100">Free Preview Access</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Browse the catalog and read introductory chapters without creating an account. Upgrade seamlessly when ready.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-8 border border-slate-800 space-y-4 hover:border-violet-500/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Bookmark className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-100">Smart Bookmarks & Notes</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Tag key insights, actionable scripts, and strategic formulas directly within individual book chapters.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Books Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div>
            <span className="text-xs font-bold text-violet-400 tracking-wider uppercase flex items-center gap-1.5 mb-1">
              <TrendingUp className="w-4 h-4" /> Trending Titles
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Featured Blueprint Books</h2>
          </div>
          <Link
            to="/books"
            className="text-sm font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
          >
            View all books <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSkeleton type="card" count={3} />
        ) : (
          <BookGrid books={featuredBooks} />
        )}
      </section>

      {/* Categories Banner */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-card rounded-3xl p-8 border border-slate-800 text-center space-y-6">
            <h3 className="text-xl font-bold text-slate-100">Explore by Category</h3>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/books?category_slug=${cat.slug}`}
                  className="px-4 py-2.5 rounded-xl glass hover:bg-violet-600/30 text-slate-200 hover:text-violet-300 font-medium text-sm border border-slate-700/60 transition-all"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
