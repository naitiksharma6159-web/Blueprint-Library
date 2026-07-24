import React, { useState, useEffect } from 'react';
import { getBooksApi, getBookDetailsApi } from '../../api/books';
import { createChapterAdminApi, updateChapterAdminApi, deleteChapterAdminApi } from '../../api/admin';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../hooks/useToast';
import { FileText, Plus, Edit2, Trash2, X, Lock, Unlock } from 'lucide-react';

export const AdminChaptersPage = () => {
  const { showSuccess, showError } = useToast();
  const [books, setBooks] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState('');
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState(null);

  const [formData, setFormData] = useState({
    chapter_number: 1,
    title: '',
    content: '',
    is_free: false,
  });

  useEffect(() => {
    const fetchBooksList = async () => {
      try {
        const data = await getBooksApi({ limit: 100 });
        setBooks(data);
        if (data.length > 0) {
          setSelectedBookId(data[0].id.toString());
        }
      } catch (err) {
        showError('Failed to fetch books.');
      }
    };
    fetchBooksList();
  }, []);

  useEffect(() => {
    if (!selectedBookId) return;

    const fetchChapters = async () => {
      setLoading(true);
      try {
        const bookDetails = await getBookDetailsApi(selectedBookId);
        setChapters(bookDetails.chapters || []);
      } catch (err) {
        showError('Failed to fetch chapters.');
      } finally {
        setLoading(false);
      }
    };

    fetchChapters();
  }, [selectedBookId]);

  const handleOpenModal = (ch = null) => {
    if (ch) {
      setEditingChapter(ch);
      setFormData({
        chapter_number: ch.chapter_number,
        title: ch.title,
        content: ch.content || '',
        is_free: ch.is_free,
      });
    } else {
      setEditingChapter(null);
      const nextNum = chapters.length > 0 ? Math.max(...chapters.map((c) => c.chapter_number)) + 1 : 1;
      setFormData({
        chapter_number: nextNum,
        title: '',
        content: '',
        is_free: false,
      });
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingChapter(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingChapter) {
        await updateChapterAdminApi(editingChapter.id, formData);
        showSuccess('Chapter updated successfully!');
      } else {
        await createChapterAdminApi(parseInt(selectedBookId), formData);
        showSuccess('Chapter created successfully!');
      }
      handleCloseModal();

      // Refresh list
      const bookDetails = await getBookDetailsApi(selectedBookId);
      setChapters(bookDetails.chapters || []);
    } catch (err) {
      showError(err.response?.data?.detail || 'Operation failed.');
    }
  };

  const handleDelete = async (chapterId) => {
    if (!window.confirm('Are you sure you want to delete this chapter?')) return;
    try {
      await deleteChapterAdminApi(chapterId);
      showSuccess('Chapter deleted.');

      const bookDetails = await getBookDetailsApi(selectedBookId);
      setChapters(bookDetails.chapters || []);
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to delete chapter.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-card rounded-3xl p-6 border border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-6 h-6 text-amber-400" /> Chapters Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">Manage chapter text, ordering, and free/premium status</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={selectedBookId}
            onChange={(e) => setSelectedBookId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs font-semibold focus:outline-none focus:border-amber-500"
          >
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </select>

          <button
            onClick={() => handleOpenModal()}
            disabled={!selectedBookId}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Add Chapter
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton type="table" count={3} />
      ) : (
        <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="p-4">Ch #</th>
                  <th className="p-4">Title</th>
                  <th className="p-4">Access Type</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {chapters.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-8 text-center text-slate-400 text-xs">
                      No chapters found for this book. Click "Add Chapter" to create one.
                    </td>
                  </tr>
                ) : (
                  chapters.map((ch) => (
                    <tr key={ch.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 font-mono font-bold text-amber-400">Chapter {ch.chapter_number}</td>
                      <td className="p-4 font-bold text-slate-100">{ch.title}</td>
                      <td className="p-4">
                        {ch.is_free ? (
                          <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-[10px] font-bold inline-flex items-center gap-1">
                            <Unlock className="w-3 h-3" /> Free Preview
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-md bg-violet-500/20 text-violet-400 text-[10px] font-bold inline-flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Premium Locked
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenModal(ch)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-violet-600 text-slate-300 hover:text-white transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(ch.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="glass-card max-w-2xl w-full p-6 rounded-3xl border border-slate-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-slate-100">
                {editingChapter ? 'Edit Chapter' : 'Create Chapter'}
              </h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Chapter #</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.chapter_number}
                    onChange={(e) => setFormData({ ...formData, chapter_number: parseInt(e.target.value) || 1 })}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Building the Cold Outreach Engine"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Content (Markdown / Text)</label>
                <textarea
                  rows="10"
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Write or paste full chapter content here..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-sm font-mono focus:outline-none focus:border-amber-500"
                ></textarea>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={formData.is_free}
                    onChange={(e) => setFormData({ ...formData, is_free: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-500 bg-slate-900 border-slate-800"
                  />
                  Free Preview Chapter (Accessible without login)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
                >
                  Save Chapter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
