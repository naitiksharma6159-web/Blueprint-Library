import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getContinueReadingApi } from '../../api/progress';
import { getBooksApi } from '../../api/books';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { Clock, PlayCircle, BookOpen, Layers } from 'lucide-react';

export const ContinueReadingPage = () => {
  const [progressList, setProgressList] = useState([]);
  const [booksMap, setBooksMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [progData, booksData] = await Promise.all([
          getContinueReadingApi(),
          getBooksApi({ limit: 100 })
        ]);

        const map = {};
        booksData.forEach((b) => {
          map[b.id] = b;
        });

        setProgressList(progData);
        setBooksMap(map);
      } catch (err) {
        console.error('Failed to load continue reading list:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <LoadingSkeleton type="card" count={3} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="glass-card rounded-3xl p-8 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-violet-400 font-bold text-xs uppercase tracking-wider">
          <Clock className="w-4 h-4" /> Personal Reading Dashboard
        </div>
        <h1 className="text-3xl font-extrabold text-slate-100">Continue Reading</h1>
        <p className="text-sm text-slate-400 max-w-xl">
          Pick up right where you left off across all your active blueprint books.
        </p>
      </div>

      {progressList.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 text-center max-w-md mx-auto space-y-4 border border-slate-800">
          <div className="w-14 h-14 rounded-2xl bg-violet-600/20 text-violet-400 flex items-center justify-center mx-auto">
            <BookOpen className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-100">No active reading progress</h3>
          <p className="text-sm text-slate-400">
            Start reading any book from our catalog to automatically track your reading position.
          </p>
          <Link
            to="/books"
            className="inline-block px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-lg shadow-violet-500/20 transition-all"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {progressList.map((prog) => {
            const book = booksMap[prog.book_id];
            if (!book) return null;

            return (
              <div
                key={prog.id}
                className="glass-card rounded-2xl p-6 border border-slate-800 hover:border-violet-500/40 transition-all space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-violet-600/20 text-violet-300 font-semibold text-[11px] border border-violet-500/30 flex items-center gap-1">
                      <Layers className="w-3 h-3" /> Book #{book.id}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {new Date(prog.last_read_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-100 line-clamp-1">{book.title}</h3>
                  <p className="text-xs text-slate-400 font-medium">Author: {book.author}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-300">Last Scroll Position</span>
                    <span className="text-violet-400 font-mono font-bold">{Math.round(prog.scroll_position)}%</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full rounded-full"
                      style={{ width: `${prog.scroll_position}%` }}
                    ></div>
                  </div>

                  <Link
                    to={`/books/${book.id}`}
                    className="w-full py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20 transition-all"
                  >
                    <PlayCircle className="w-4 h-4" /> Resume Reading
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
