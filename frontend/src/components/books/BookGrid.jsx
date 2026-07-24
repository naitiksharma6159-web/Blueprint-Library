import React from 'react';
import { BookCard } from './BookCard';
import { BookX } from 'lucide-react';

export const BookGrid = ({ books = [] }) => {
  if (books.length === 0) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center max-w-md mx-auto space-y-4 border border-slate-800">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
          <BookX className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-200">No books found</h3>
        <p className="text-sm text-slate-400">
          Try adjusting your search terms or category filters to find what you are looking for.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
};
