import apiClient from './axios';

export const getChapterByBookAndNumberApi = async (bookId, chapterNumber) => {
  const response = await apiClient.get(`/books/${bookId}/chapters/${chapterNumber}`);
  return response.data;
};

export const getChapterByIdApi = async (chapterId) => {
  const response = await apiClient.get(`/chapters/${chapterId}`);
  return response.data;
};
