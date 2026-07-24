import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getChapterByBookAndNumberApi } from '../../api/chapters';
import { saveProgressApi } from '../../api/progress';
import { createBookmarkApi, getBookmarksApi, deleteBookmarkApi } from '../../api/bookmarks';
import { ReaderToolbar } from '../../components/reader/ReaderToolbar';
import { LockScreen } from '../../components/reader/LockScreen';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { useToast } from '../../hooks/useToast';

export const ChapterReaderPage = () => {
  const { bookId, chapterNumber } = useParams();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showSuccess, showError } = useToast();

  const [chapter, setChapter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [fontSize, setFontSize] = useState(18);
  const [fontFamily, setFontFamily] = useState('sans'); // 'sans', 'serif', 'mono'
  const [readerWidth, setReaderWidth] = useState('standard'); // 'narrow', 'standard', 'wide'
  const [scrollPercentage, setScrollPercentage] = useState(0);
  const [bookmarkId, setBookmarkId] = useState(null);

  const articleRef = useRef(null);

  // Fetch chapter details
  useEffect(() => {
    const fetchChapter = async () => {
      setLoading(true);
      setLocked(false);
      try {
        const data = await getChapterByBookAndNumberApi(bookId, chapterNumber);
        setChapter(data);

        // Check if bookmarked
        if (user && data.id) {
          try {
            const bms = await getBookmarksApi(bookId);
            const found = bms.find((b) => b.chapter_id === data.id);
            setBookmarkId(found ? found.id : null);
          } catch (bmErr) {
            console.error('Failed to check bookmarks:', bmErr);
          }
        }
      } catch (err) {
        if (err.response && (err.response.status === 401 || err.response.status === 403)) {
          setLocked(true);
        } else {
          showError(err.response?.data?.detail || 'Failed to load chapter.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchChapter();
    window.scrollTo(0, 0);
  }, [bookId, chapterNumber, user]);

  // Scroll position listener & progress sync
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentScroll = window.scrollY;
        const pct = Math.min(100, Math.max(0, (currentScroll / totalHeight) * 100));
        setScrollPercentage(Math.round(pct));
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Debounced progress save for authenticated user
  useEffect(() => {
    if (!user || !chapter || locked) return;

    const timer = setTimeout(() => {
      if (scrollPercentage >= 0) {
        saveProgressApi({
          book_id: parseInt(bookId),
          chapter_id: chapter.id,
          scroll_position: scrollPercentage,
          is_completed: scrollPercentage >= 90,
        }).catch((err) => console.error('Failed to auto-save progress:', err));
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [scrollPercentage, user, chapter, bookId, locked]);

  const handleToggleBookmark = async () => {
    if (!user) {
      showError('Please sign in to bookmark chapters.');
      return;
    }

    try {
      if (bookmarkId) {
        await deleteBookmarkApi(bookmarkId);
        setBookmarkId(null);
        showSuccess('Bookmark removed');
      } else {
        const newBm = await createBookmarkApi({
          book_id: parseInt(bookId),
          chapter_id: chapter.id,
          note: `Bookmark for Chapter ${chapter.chapter_number}: ${chapter.title}`,
        });
        setBookmarkId(newBm.id);
        showSuccess('Chapter bookmarked!');
      }
    } catch (err) {
      showError('Failed to update bookmark.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <LoadingSkeleton type="reader" />
      </div>
    );
  }

  if (locked) {
    return (
      <LockScreen
        chapterNumber={chapterNumber}
        bookId={bookId}
        chapterTitle={chapter?.title}
      />
    );
  }

  if (!chapter) {
    return (
      <div className="max-w-md mx-auto my-16 glass-card rounded-3xl p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-100">Chapter Not Found</h2>
        <p className="text-sm text-slate-400">The requested chapter could not be located.</p>
      </div>
    );
  }

  // Width container class computation
  const widthClass =
    readerWidth === 'narrow'
      ? 'max-w-2xl'
      : readerWidth === 'wide'
      ? 'max-w-5xl'
      : 'max-w-3xl';

  // Font family class computation
  const fontClass =
    fontFamily === 'serif'
      ? 'font-reader-serif'
      : fontFamily === 'mono'
      ? 'font-reader-mono'
      : 'font-reader-sans';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pb-20"
    >
      {/* Reader Toolbar */}
      <ReaderToolbar
        bookId={bookId}
        chapter={chapter}
        prevChapterNum={chapter.prev_chapter_number}
        nextChapterNum={chapter.next_chapter_number}
        fontSize={fontSize}
        setFontSize={setFontSize}
        fontFamily={fontFamily}
        setFontFamily={setFontFamily}
        readerWidth={readerWidth}
        setReaderWidth={setReaderWidth}
        isBookmarked={!!bookmarkId}
        onToggleBookmark={handleToggleBookmark}
        theme={theme}
        toggleTheme={toggleTheme}
        scrollPercentage={scrollPercentage}
      />

      {/* Reader Article Container */}
      <main className={`${widthClass} mx-auto px-4 sm:px-6 transition-all duration-300`}>
        <div className="glass-card rounded-3xl p-6 sm:p-12 border border-slate-800/80 shadow-2xl space-y-8">
          <header className="border-b border-slate-800/80 pb-6 space-y-2">
            <span className="px-3 py-1 rounded-full bg-violet-600/20 text-violet-300 text-xs font-bold uppercase tracking-wider border border-violet-500/30">
              Chapter {chapter.chapter_number}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 leading-tight">
              {chapter.title}
            </h1>
          </header>

          <article
            ref={articleRef}
            className={`prose-reader ${fontClass} transition-all duration-200`}
            style={{ fontSize: `${fontSize}px` }}
          >
            {chapter.content ? (
              chapter.content.split('\n\n').map((paragraph, index) => (
                <p key={index} className="mb-6 text-slate-200">
                  {paragraph}
                </p>
              ))
            ) : (
              <p className="text-slate-400 italic">No content available for this chapter.</p>
            )}
          </article>
        </div>
      </main>
    </motion.div>
  );
};
