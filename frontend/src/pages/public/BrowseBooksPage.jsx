import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getBooksApi } from '../../api/books';
import { getCategoriesApi } from '../../api/categories';
import { BookGrid } from '../../components/books/BookGrid';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { Search, Filter, Sparkles, Layers } from 'lucide-react';

export const BrowseBooksPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const categorySlug = searchParams.get('category_slug') || '';
  const isFeatured = searchParams.get('is_featured') === 'true';

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const cats = await getCategoriesApi();
        setCategories(cats);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const params = {};
        if (search) params.search = search;
        if (categorySlug) params.category_slug = categorySlug;
        if (isFeatured) params.is_featured = true;

        const data = await getBooksApi(params);
        setBooks(data);
      } catch (err) {
        console.error('Failed to load books:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [search, categorySlug, isFeatured]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    if (val) {
      searchParams.set('search', val);
    } else {
      searchParams.delete('search');
    }
    setSearchParams(searchParams);
  };

  const handleCategorySelect = (slug) => {
    if (slug === categorySlug) {
      searchParams.delete('category_slug');
    } else {
      searchParams.set('category_slug', slug);
    }
    setSearchParams(searchParams);
  };

  const toggleFeaturedFilter = () => {
    if (isFeatured) {
      searchParams.delete('is_featured');
    } else {
      searchParams.set('is_featured', 'true');
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-8 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 text-violet-400 font-bold text-xs uppercase tracking-wider">
          <Layers className="w-4 h-4" /> Digital Ebook Library
        </div>
        <h1 className="text-3xl font-extrabold text-slate-100">Browse Blueprint Catalog</h1>
        <p className="text-sm text-slate-400 max-w-xl leading-relaxed">
          Filter by topic, search by title or author, and start reading free preview chapters instantly.
        </p>

        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by book title or author..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          <button
            onClick={toggleFeaturedFilter}
            className={`px-5 py-3 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 border transition-all ${
              isFeatured
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 shadow-lg shadow-amber-500/10'
                : 'glass text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" /> Featured Only
          </button>
        </div>

        {/* Category Pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
            <span className="text-xs font-semibold text-slate-400 mr-2 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Categories:
            </span>
            <button
              onClick={() => handleCategorySelect('')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                !categorySlug
                  ? 'bg-violet-600 text-white shadow-md shadow-violet-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategorySelect(cat.slug)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  categorySlug === cat.slug
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Book Grid Content */}
      {loading ? (
        <LoadingSkeleton type="card" count={6} />
      ) : (
        <BookGrid books={books} />
      )}
    </div>
  );
};
