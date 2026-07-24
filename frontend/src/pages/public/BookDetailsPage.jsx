import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBookDetailsApi } from '../../api/books';
import { getBookProgressSummaryApi } from '../../api/progress';
import { ChapterList } from '../../components/books/ChapterList';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useAuth } from '../../hooks/useAuth';
import {
  BookOpen,
  User,
  Tag,
  ListOrdered,
  PlayCircle,
  BarChart3,
  Sparkles
} from 'lucide-react';

export const BookDetailsPage = () => {
  const { idOrSlug } = useParams();
  const { user } = useAuth();
  const [book, setBook] = useState(null);
  const [progressSummary, setProgressSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true);
      try {
        const data = await getBookDetailsApi(idOrSlug);
        setBook(data);

        if (user && data.id) {
          try {
            const prog = await getBookProgressSummaryApi(data.id);
            setProgressSummary(prog);
          } catch (pErr) {
            console.error('Failed to load progress summary:', pErr);
          }
        }
      } catch (err) {
        console.error('Failed to load book details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [idOrSlug, user]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <LoadingSkeleton type="reader" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-md mx-auto my-16 glass-card rounded-3xl p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-100">Book Not Found</h2>
        <p className="text-sm text-slate-400">The book you are looking for does not exist or has been removed.</p>
        <Link to="/books" className="inline-block px-5 py-2.5 rounded-xl bg-violet-600 text-white font-semibold text-sm">
          Browse Catalog
        </Link>
      </div>
    );
  }

  const continueChapterNum = progressSummary?.last_read_chapter_number || 1;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Book Hero Showcase */}
      <div className="glass-card rounded-3xl p-6 sm:p-10 border border-slate-800 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden">
        {/* Cover Graphic */}
        <div className="w-full md:w-64 aspect-[3/4] rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shrink-0 relative flex items-center justify-center">
          {book.cover_image_url ? (
            <img src={book.cover_image_url} alt={book.title} className="w-full h-full object-cover" />
          ) : (
            <div className="text-center p-6 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-violet-600/20 text-violet-400 flex items-center justify-center mx-auto">
                <BookOpen className="w-8 h-8" />
              </div>
              <p className="text-xs font-bold text-slate-300">{book.title}</p>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {book.category && (
                <span className="px-3 py-1 rounded-xl bg-violet-600/20 text-violet-300 font-semibold text-xs border border-violet-500/30 flex items-center gap-1">
                  <Tag className="w-3 h-3" /> {book.category.name}
                </span>
              )}
              {book.is_featured && (
                <span className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-400 font-semibold text-xs border border-amber-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Featured Edition
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 leading-tight">
              {book.title}
            </h1>
            <p className="text-sm font-semibold text-slate-400 flex items-center gap-2">
              <User className="w-4 h-4 text-violet-400" /> Authored by {book.author}
            </p>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            {book.description || 'No detailed description available.'}
          </p>

          {/* Reading Action Buttons & Progress Bar */}
          <div className="pt-4 border-t border-slate-800 space-y-4">
            {progressSummary && progressSummary.reading_percentage > 0 && (
              <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-violet-400" /> Reading Progress
                  </span>
                  <span className="text-violet-400 font-mono font-bold">
                    {progressSummary.reading_percentage}% Complete
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full rounded-full transition-all"
                    style={{ width: `${progressSummary.reading_percentage}%` }}
                  ></div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/books/${book.id}/read/${continueChapterNum}`}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-violet-500/25 flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
              >
                <PlayCircle className="w-5 h-5" />
                {progressSummary && progressSummary.reading_percentage > 0
                  ? `Resume Chapter ${continueChapterNum}`
                  : 'Start Reading Chapter 1'}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Table of Contents Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <ListOrdered className="w-5 h-5 text-violet-400" /> Table of Contents
          </h3>
          <span className="text-xs font-semibold text-slate-400">
            {book.chapters ? book.chapters.length : 0} Chapters Total
          </span>
        </div>

        <ChapterList bookId={book.id} chapters={book.chapters || []} />
      </section>
    </div>
  );
};
