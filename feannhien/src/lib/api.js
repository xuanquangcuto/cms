import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = Cookies.get('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/api/admin/auth/refresh`, {
            refreshToken,
          });

          const { accessToken } = response.data.data;
          Cookies.set('accessToken', accessToken);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;

          return api(originalRequest);
        }
      } catch (refreshError) {
        Cookies.remove('accessToken');
        Cookies.remove('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/api/admin/auth/login', { email, password }),
  logout: () => api.post('/api/admin/auth/logout'),
  refresh: (refreshToken) => api.post('/api/admin/auth/refresh', { refreshToken }),
  getProfile: () => api.get('/api/admin/auth/profile'),
  changePassword: (currentPassword, newPassword) =>
    api.post('/api/admin/auth/change-password', { currentPassword, newPassword }),
  forgotPassword: (email) => api.post('/api/admin/auth/forgot-password', { email }),
  resetPassword: (token, password) =>
    api.post('/api/admin/auth/reset-password', { token, password }),
};

// Users API
export const usersAPI = {
  getList: (params) => api.get('/api/admin/users', { params }),
  getById: (id) => api.get(`/api/admin/users/${id}`),
  create: (data) => api.post('/api/admin/users', data),
  update: (id, data) => api.put(`/api/admin/users/${id}`, data),
  delete: (id) => api.delete(`/api/admin/users/${id}`),
};

// Media API
export const mediaAPI = {
  getList: (params) => api.get('/api/admin/media', { params }),
  upload: (formData) =>
    api.post('/api/admin/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  uploadMultiple: (formData) =>
    api.post('/api/admin/media/upload-multiple', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getById: (id) => api.get(`/api/admin/media/${id}`),
  update: (id, data) => api.put(`/api/admin/media/${id}`, data),
  delete: (id) => api.delete(`/api/admin/media/${id}`),
};

// Pages API
export const pagesAPI = {
  getList: (params) => api.get('/api/admin/pages', { params }),
  create: (data) => api.post('/api/admin/pages', data),
  getBySlug: (slug) => api.get(`/api/admin/pages/${slug}`),
  update: (slug, data) => api.put(`/api/admin/pages/${slug}`, data),
  delete: (slug) => api.delete(`/api/admin/pages/${slug}`),
  reorder: (pageOrders) => api.put('/api/admin/pages/reorder', { pageOrders }),
  getRevisions: (slug, params) => api.get(`/api/admin/pages/${slug}/revisions`, { params }),
  restoreRevision: (slug, revisionId) => api.post(`/api/admin/pages/${slug}/restore/${revisionId}`),
};

// Services API
export const servicesAPI = {
  getList: (params) => api.get('/api/admin/services', { params }),
  getById: (id) => api.get(`/api/admin/services/${id}`),
  create: (data) => api.post('/api/admin/services', data),
  update: (id, data) => api.put(`/api/admin/services/${id}`, data),
  delete: (id) => api.delete(`/api/admin/services/${id}`),
  toggle: (id) => api.patch(`/api/admin/services/${id}/toggle`),
  reorder: (data) => api.put('/api/admin/services/reorder', data),
};

// Gallery API
export const galleryAPI = {
  // Albums
  getAlbums: (params) => api.get('/api/admin/gallery/albums', { params }),
  getAlbumById: (id) => api.get(`/api/admin/gallery/albums/${id}`),
  createAlbum: (data) => api.post('/api/admin/gallery/albums', data),
  updateAlbum: (id, data) => api.put(`/api/admin/gallery/albums/${id}`, data),
  deleteAlbum: (id) => api.delete(`/api/admin/gallery/albums/${id}`),
  toggleAlbum: (id) => api.patch(`/api/admin/gallery/albums/${id}/toggle`),
  // Images
  getImages: (albumId, params) => api.get(`/api/admin/gallery/albums/${albumId}/images`, { params }),
  addImages: (albumId, data) => api.post(`/api/admin/gallery/albums/${albumId}/images`, data),
  updateImage: (albumId, imageId, data) =>
    api.put(`/api/admin/gallery/albums/${albumId}/images/${imageId}`, data),
  deleteImage: (albumId, imageId) =>
    api.delete(`/api/admin/gallery/albums/${albumId}/images/${imageId}`),
  reorderImages: (albumId, data) =>
    api.put(`/api/admin/gallery/albums/${albumId}/images/reorder`, data),
};

// FAQ API
export const faqAPI = {
  // Categories
  getCategories: (params) => api.get('/api/admin/faq/categories', { params }),
  getCategoryById: (id) => api.get(`/api/admin/faq/categories/${id}`),
  createCategory: (data) => api.post('/api/admin/faq/categories', data),
  updateCategory: (id, data) => api.put(`/api/admin/faq/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/api/admin/faq/categories/${id}`),
  // Items
  getItems: (params) => api.get('/api/admin/faq/items', { params }),
  getItemById: (id) => api.get(`/api/admin/faq/items/${id}`),
  createItem: (data) => api.post('/api/admin/faq/items', data),
  updateItem: (id, data) => api.put(`/api/admin/faq/items/${id}`, data),
  deleteItem: (id) => api.delete(`/api/admin/faq/items/${id}`),
  toggleItem: (id) => api.patch(`/api/admin/faq/items/${id}/toggle`),
  reorderItems: (data) => api.put('/api/admin/faq/items/reorder', data),
};

// News API
export const newsAPI = {
  // Categories
  getCategories: (params) => api.get('/api/admin/news/categories', { params }),
  getCategoryById: (id) => api.get(`/api/admin/news/categories/${id}`),
  createCategory: (data) => api.post('/api/admin/news/categories', data),
  updateCategory: (id, data) => api.put(`/api/admin/news/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/api/admin/news/categories/${id}`),
  // Tags
  getTags: () => api.get('/api/admin/news/tags'),
  getTagById: (id) => api.get(`/api/admin/news/tags/${id}`),
  createTag: (data) => api.post('/api/admin/news/tags', data),
  updateTag: (id, data) => api.put(`/api/admin/news/tags/${id}`, data),
  deleteTag: (id) => api.delete(`/api/admin/news/tags/${id}`),
  // Articles
  getArticles: (params) => api.get('/api/admin/news/articles', { params }),
  getArticleById: (id) => api.get(`/api/admin/news/articles/${id}`),
  createArticle: (data) => api.post('/api/admin/news/articles', data),
  updateArticle: (id, data) => api.put(`/api/admin/news/articles/${id}`, data),
  deleteArticle: (id) => api.delete(`/api/admin/news/articles/${id}`),
};

// Roles API
export const rolesAPI = {
  getList: (params) => api.get('/api/admin/roles', { params }),
  getById: (id) => api.get(`/api/admin/roles/${id}`),
  create: (data) => api.post('/api/admin/roles', data),
  update: (id, data) => api.put(`/api/admin/roles/${id}`, data),
  delete: (id) => api.delete(`/api/admin/roles/${id}`),
  assignPermissions: (id, data) => api.put(`/api/admin/roles/${id}/permissions`, data),
  getUserPermissions: (userId) => api.get(`/api/admin/roles/users/${userId}/permissions`),
};

// Permissions API
export const permissionsAPI = {
  getList: (params) => api.get('/api/admin/permissions', { params }),
  getById: (id) => api.get(`/api/admin/permissions/${id}`),
  create: (data) => api.post('/api/admin/permissions', data),
  update: (id, data) => api.put(`/api/admin/permissions/${id}`, data),
  delete: (id) => api.delete(`/api/admin/permissions/${id}`),
  seed: () => api.post('/api/admin/permissions/seed'),
  setupSystem: () => api.post('/api/admin/permissions/setup-system'),
};

// Contacts API
export const contactsAPI = {
  getList: (params) => api.get('/api/admin/contacts', { params }),
  getById: (id) => api.get(`/api/admin/contacts/${id}`),
  updateStatus: (id, status, notes) =>
    api.patch(`/api/admin/contacts/${id}/status`, { status, notes }),
  delete: (id) => api.delete(`/api/admin/contacts/${id}`),
};

// Settings API
export const settingsAPI = {
  getAll: () => api.get('/api/admin/settings'),
  getByGroup: (group) => api.get(`/api/admin/settings/group/${group}`),
  update: (data) => api.put('/api/admin/settings', data),
};

// Menus API
export const menusAPI = {
  getList: (params) => api.get('/api/admin/menus', { params }),
  getById: (id) => api.get(`/api/admin/menus/${id}`),
  create: (data) => api.post('/api/admin/menus', data),
  update: (id, data) => api.put(`/api/admin/menus/${id}`, data),
  delete: (id) => api.delete(`/api/admin/menus/${id}`),
  getPages: () => api.get('/api/admin/menus/pages'),
  // Menu Items
  addItem: (menuId, data) => api.post(`/api/admin/menus/${menuId}/items`, data),
  updateItem: (itemId, data) => api.put(`/api/admin/menus/items/${itemId}`, data),
  deleteItem: (itemId) => api.delete(`/api/admin/menus/items/${itemId}`),
};

// Products API
export const productsAPI = {
  // Categories
  getCategories: (params) => api.get('/api/admin/products/categories', { params }),
  getCategoryById: (id) => api.get(`/api/admin/products/categories/${id}`),
  createCategory: (data) => api.post('/api/admin/products/categories', data),
  updateCategory: (id, data) => api.put(`/api/admin/products/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/api/admin/products/categories/${id}`),
  getCategoriesTree: () => api.get('/api/admin/products/categories/tree'),
  reorderCategories: (data) => api.put('/api/admin/products/categories/reorder', data),
  // Products
  getProducts: (params) => api.get('/api/admin/products', { params }),
  getProductById: (id) => api.get(`/api/admin/products/${id}`),
  createProduct: (data) => api.post('/api/admin/products', data),
  updateProduct: (id, data) => api.put(`/api/admin/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/api/admin/products/${id}`),
  reorderProducts: (data) => api.put('/api/admin/products/reorder', data),
};
