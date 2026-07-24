import apiClient from './axios';

// Category CRUD
export const createCategoryAdminApi = async (data) => {
  const response = await apiClient.post('/admin/categories', data);
  return response.data;
};

export const updateCategoryAdminApi = async (categoryId, data) => {
  const response = await apiClient.put(`/admin/categories/${categoryId}`, data);
  return response.data;
};

export const deleteCategoryAdminApi = async (categoryId) => {
  const response = await apiClient.delete(`/admin/categories/${categoryId}`);
  return response.data;
};

// Book CRUD
export const createBookAdminApi = async (data) => {
  const response = await apiClient.post('/admin/books', data);
  return response.data;
};

export const updateBookAdminApi = async (bookId, data) => {
  const response = await apiClient.put(`/admin/books/${bookId}`, data);
  return response.data;
};

export const deleteBookAdminApi = async (bookId) => {
  const response = await apiClient.delete(`/admin/books/${bookId}`);
  return response.data;
};

// Chapter CRUD
export const createChapterAdminApi = async (bookId, data) => {
  const response = await apiClient.post(`/admin/books/${bookId}/chapters`, data);
  return response.data;
};

export const updateChapterAdminApi = async (chapterId, data) => {
  const response = await apiClient.put(`/admin/chapters/${chapterId}`, data);
  return response.data;
};

export const deleteChapterAdminApi = async (chapterId) => {
  const response = await apiClient.delete(`/admin/chapters/${chapterId}`);
  return response.data;
};

// Users List
export const getAdminUsersApi = async (params = {}) => {
  const response = await apiClient.get('/admin/users', { params });
  return response.data;
};

