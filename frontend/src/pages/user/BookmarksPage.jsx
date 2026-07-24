import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getBookmarksApi, deleteBookmarkApi } from '../../api/bookmarks';
import { getBooksApi } from '../../api/books';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../hooks/useToast';
import { Bookmark, Trash2, ExternalLink } from 'lucide-react';

export const BookmarksPage = () => {
  const { showSuccess, showError } = useToast();
  const [bookmarks, setBookmarks] = useState([]);
  const [booksMap, setBooksMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookmarksData = async () => {
      setLoading(true);
      try {
        const [bmData, booksData] = await Promise.all([
          getBookmarksApi(),
          getBooksApi({ limit: 100 })
        ]);

        const map = {};
        booksData.forEach((b) => {
          map[b.id] = b;
        });

        setBookmarks(bmData);
        setBooksMap(map);
      } catch (err) {
        console.error('Failed to load bookmarks:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookmarksData();
  }, []);

  const handleDeleteBookmark = async (id) => {
    try {
      await deleteBookmarkApi(id);
      setBookmarks((prev) => prev.filter((bm) => bm.id !== id));
      showSuccess('Bookmark deleted');
    } catch (err) {
      showError('Failed to delete bookmark.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <LoadingSkeleton type="table" count={4} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="glass-card rounded-3xl p-8 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
          <Bookmark className="w-4 h-4" /> Personal Saved Items
        </div>
        <h1 className="text-3xl font-extrabold text-slate-100">My Bookmarks</h1>
        <p className="text-sm text-slate-400 max-w-xl">
          Quickly jump back to your saved chapter highlights, formulas, and notes.
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center max-w-md mx-auto space-y-4 border border-slate-800">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
            <Bookmark className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-100">No bookmarks saved</h3>
          <p className="text-sm text-slate-400">
            Click the bookmark icon while reading any chapter to save it here for instant access.
          </p>
          <Link
            to="/books"
            className="inline-block px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-lg shadow-violet-500/20 transition-all"
          >
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((bm) => {
            const book = booksMap[bm.book_id];

            return (
              <div
                key={bm.id}
                className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-amber-500/30 transition-all"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-400 font-bold text-[11px]">
                      Chapter #{bm.chapter_id}
                    </span>
                    {book && (
                      <span className="text-xs font-semibold text-slate-300">
                        {book.title}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-200 font-medium">
                    {bm.note || 'Bookmarked chapter position'}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Saved on {new Date(bm.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {book && (
                    <Link
                      to={`/books/${bm.book_id}`}
                      className="px-4 py-2 rounded-xl bg-violet-600/20 hover:bg-violet-600 text-violet-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 border border-violet-500/30 transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open Chapter
                    </Link>
                  )}

                  <button
                    onClick={() => handleDeleteBookmark(bm.id)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                    title="Delete Bookmark"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
