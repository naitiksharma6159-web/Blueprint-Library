import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles, Layers } from 'lucide-react';

export const BookCard = ({ book }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
      className="group glass-card rounded-2xl p-5 border border-slate-800 hover:border-violet-500/50 transition-all duration-300 flex flex-col justify-between hover:shadow-2xl hover:shadow-violet-500/10"
    >
      <div>
        {/* Cover Image / Placeholder */}
        <div className="relative aspect-[3/4] rounded-xl overflow-hidden mb-4 bg-slate-900 border border-slate-800 flex items-center justify-center">
          {book.cover_image_url ? (
            <img
              src={book.cover_image_url}
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="text-center p-6 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-violet-600/20 text-violet-400 flex items-center justify-center mx-auto">
                <BookOpen className="w-6 h-6" />
              </div>
              <p className="text-xs font-semibold text-slate-400 line-clamp-2">{book.title}</p>
            </div>
          )}

          {book.is_featured && (
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-amber-500/90 text-slate-950 font-bold text-[10px] tracking-wide uppercase flex items-center gap-1 shadow-lg backdrop-blur-md">
              <Sparkles className="w-3 h-3 fill-slate-950" /> Featured
            </div>
          )}

          {book.category && (
            <div className="absolute bottom-3 left-3 right-3 px-2.5 py-1 rounded-lg glass text-violet-300 font-medium text-xs truncate">
              {book.category.name}
            </div>
          )}
        </div>

        {/* Title & Author */}
        <h3 className="text-lg font-bold text-slate-100 group-hover:text-violet-400 transition-colors line-clamp-2 mb-1">
          {book.title}
        </h3>
        <p className="text-xs font-medium text-slate-400 mb-3">By {book.author}</p>
        <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
          {book.description || 'No description available for this volume.'}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
          <Layers className="w-3.5 h-3.5 text-violet-400" /> Blueprint Book
        </span>
        <Link
          to={`/books/${book.slug || book.id}`}
          className="px-3.5 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600 text-violet-300 hover:text-white text-xs font-semibold border border-violet-500/30 transition-all focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          View Book
        </Link>
      </div>
    </motion.div>
  );
};
