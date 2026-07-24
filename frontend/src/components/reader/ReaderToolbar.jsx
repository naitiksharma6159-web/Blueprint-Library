import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Type,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  BookOpen
} from 'lucide-react';

export const ReaderToolbar = ({
  bookId,
  chapter,
  prevChapterNum,
  nextChapterNum,
  fontSize,
  setFontSize,
  fontFamily = 'sans',
  setFontFamily,
  readerWidth = 'standard',
  setReaderWidth,
  isBookmarked,
  onToggleBookmark,
  theme,
  toggleTheme,
  scrollPercentage
}) => {
  return (
    <div className="sticky top-16 z-30 glass border-b border-slate-800/80 px-4 py-3 mb-8 transition-all shadow-lg">
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Back button */}
        <Link
          to={`/books/${bookId}`}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-violet-500 rounded-lg px-2 py-1"
          aria-label="Back to book details"
        >
          <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Book Details</span>
        </Link>

        {/* Middle Controls Group */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Font Size Controls */}
          <div className="flex items-center gap-1 bg-slate-900/90 px-2.5 py-1 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 font-medium mr-1 flex items-center gap-1">
              <Type className="w-3.5 h-3.5" /> Size
            </span>
            <button
              onClick={() => setFontSize((prev) => Math.max(14, prev - 2))}
              className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
              aria-label="Decrease font size"
            >
              -
            </button>
            <span className="text-xs font-mono text-violet-400 font-bold w-6 text-center">{fontSize}px</span>
            <button
              onClick={() => setFontSize((prev) => Math.min(28, prev + 2))}
              className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
              aria-label="Increase font size"
            >
              +
            </button>
          </div>

          {/* Font Family Selector */}
          {setFontFamily && (
            <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs font-medium text-slate-300">
              <button
                onClick={() => setFontFamily('sans')}
                className={`px-2 py-1 rounded-lg transition-colors ${
                  fontFamily === 'sans' ? 'bg-violet-600 text-white font-bold' : 'hover:text-white'
                }`}
                title="Sans-serif font"
              >
                Sans
              </button>
              <button
                onClick={() => setFontFamily('serif')}
                className={`px-2 py-1 rounded-lg font-serif transition-colors ${
                  fontFamily === 'serif' ? 'bg-violet-600 text-white font-bold' : 'hover:text-white'
                }`}
                title="Serif font"
              >
                Serif
              </button>
              <button
                onClick={() => setFontFamily('mono')}
                className={`px-2 py-1 rounded-lg font-mono transition-colors ${
                  fontFamily === 'mono' ? 'bg-violet-600 text-white font-bold' : 'hover:text-white'
                }`}
                title="Monospace font"
              >
                Mono
              </button>
            </div>
          )}

          {/* Width Selector */}
          {setReaderWidth && (
            <div className="hidden md:flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs font-medium text-slate-300">
              <button
                onClick={() => setReaderWidth('narrow')}
                className={`px-2 py-1 rounded-lg transition-colors ${
                  readerWidth === 'narrow' ? 'bg-violet-600 text-white font-bold' : 'hover:text-white'
                }`}
                title="Narrow reading column"
              >
                Narrow
              </button>
              <button
                onClick={() => setReaderWidth('standard')}
                className={`px-2 py-1 rounded-lg transition-colors ${
                  readerWidth === 'standard' ? 'bg-violet-600 text-white font-bold' : 'hover:text-white'
                }`}
                title="Standard reading column"
              >
                Standard
              </button>
              <button
                onClick={() => setReaderWidth('wide')}
                className={`px-2 py-1 rounded-lg transition-colors ${
                  readerWidth === 'wide' ? 'bg-violet-600 text-white font-bold' : 'hover:text-white'
                }`}
                title="Wide reading column"
              >
                Wide
              </button>
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {onToggleBookmark && (
            <button
              onClick={onToggleBookmark}
              className={`p-2 rounded-xl border transition-all flex items-center gap-1 text-xs font-medium ${
                isBookmarked
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 shadow-md shadow-amber-500/10'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700/50 hover:text-white'
              }`}
              title={isBookmarked ? 'Bookmarked' : 'Add Bookmark'}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark this chapter'}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400' : ''}`} />
            </button>
          )}

          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700/50"
            title="Toggle color theme"
            aria-label="Toggle dark/light theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>

          {/* Chapter Prev/Next */}
          <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
            {prevChapterNum ? (
              <Link
                to={`/books/${bookId}/read/${prevChapterNum}`}
                className="p-2 rounded-xl bg-slate-800 hover:bg-violet-600 text-slate-300 hover:text-white transition-colors"
                title={`Previous: Chapter ${prevChapterNum}`}
                aria-label={`Go to previous chapter ${prevChapterNum}`}
              >
                <ChevronLeft className="w-4 h-4" />
              </Link>
            ) : (
              <span className="p-2 rounded-xl text-slate-700 cursor-not-allowed">
                <ChevronLeft className="w-4 h-4" />
              </span>
            )}

            {nextChapterNum ? (
              <Link
                to={`/books/${bookId}/read/${nextChapterNum}`}
                className="p-2 rounded-xl bg-slate-800 hover:bg-violet-600 text-slate-300 hover:text-white transition-colors"
                title={`Next: Chapter ${nextChapterNum}`}
                aria-label={`Go to next chapter ${nextChapterNum}`}
              >
                <ChevronRight className="w-4 h-4" />
              </Link>
            ) : (
              <span className="p-2 rounded-xl text-slate-700 cursor-not-allowed">
                <ChevronRight className="w-4 h-4" />
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Reading Progress Bar */}
      <div className="w-full bg-slate-800/50 h-1.5 mt-2 rounded-full overflow-hidden">
        <div
          className="bg-gradient-to-r from-violet-500 via-indigo-400 to-purple-500 h-full transition-all duration-150"
          style={{ width: `${scrollPercentage}%` }}
        ></div>
      </div>
    </div>
  );
};
