import apiClient from './axios';

export const createBookmarkApi = async (bookmarkData) => {
  const response = await apiClient.post('/bookmarks', bookmarkData);
  return response.data;
};

export const getBookmarksApi = async (bookId = null) => {
  const params = bookId ? { book_id: bookId } : {};
  const response = await apiClient.get('/bookmarks', { params });
  return response.data;
};

export const deleteBookmarkApi = async (bookmarkId) => {
  const response = await apiClient.delete(`/bookmarks/${bookmarkId}`);
  return response.data;
};
