import apiClient from './axios';

export const saveProgressApi = async (progressData) => {
  const response = await apiClient.post('/progress', progressData);
  return response.data;
};

export const getContinueReadingApi = async () => {
  const response = await apiClient.get('/progress/continue');
  return response.data;
};

export const getBookProgressSummaryApi = async (bookId) => {
  const response = await apiClient.get(`/progress/book/${bookId}`);
  return response.data;
};
