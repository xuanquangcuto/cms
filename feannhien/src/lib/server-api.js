import { headers } from 'next/headers';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Server-side API client with authentication
class ServerAPI {
  async makeRequest(endpoint, options = {}) {
    const headersList = await headers();
    const token = headersList.get('x-auth-token');

    if (!token) {
      throw new Error('No authentication token available');
    }

    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
      cache: 'no-store', // Always fetch fresh data
      ...options,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      // Handle errors gracefully for SSR - return empty data instead of throwing
      if (response.status === 404 || response.status === 403) {
        // Return empty data structure for 404s and 403s (permission issues in SSR)
        return { data: [], meta: { page: 1, total: 0, totalPages: 1 } };
      }
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // Settings API
  async getSettings() {
    return this.makeRequest('/api/admin/settings');
  }

  async updateSettings(data) {
    return this.makeRequest('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Media API
  async getMedia(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/api/admin/media${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest(endpoint);
  }

  // Pages API
  async getPages(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/api/admin/pages${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest(endpoint);
  }

  async getPageBySlug(slug) {
    return this.makeRequest(`/api/admin/pages/${slug}`);
  }

  // Services API
  async getServices(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/api/admin/services${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest(endpoint);
  }

  async getServiceById(id) {
    return this.makeRequest(`/api/admin/services/${id}`);
  }

  // Users API
  async getUsers() {
    return this.makeRequest('/api/admin/users');
  }

  // Dashboard Stats API
  async getDashboardStats() {
    return this.makeRequest('/api/admin/dashboard/stats');
  }

  async getRecentActivities() {
    return this.makeRequest('/api/admin/dashboard/activities');
  }

  // Contacts API
  async getContacts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/api/admin/contacts${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest(endpoint);
  }

  // News API
  async getArticles(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/api/admin/news/articles${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest(endpoint);
  }

  async getArticleById(id) {
    return this.makeRequest(`/api/admin/news/articles/${id}`);
  }

  async getNewsCategories() {
    return this.makeRequest('/api/admin/news/categories');
  }

  // FAQ API
  async getFaqCategories() {
    return this.makeRequest('/api/admin/faq/categories');
  }

  async getFaqItems(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/api/admin/faq/items${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest(endpoint);
  }

  // Gallery API
  async getAlbums(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/api/admin/gallery/albums${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest(endpoint);
  }

  async getAlbumById(id) {
    return this.makeRequest(`/api/admin/gallery/albums/${id}`);
  }

  // Products API
  async getProducts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/api/admin/products${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest(endpoint);
  }

  async getProductById(id) {
    return this.makeRequest(`/api/admin/products/${id}`);
  }

  async getProductCategories() {
    return this.makeRequest('/api/admin/products/categories');
  }

  // News API
  async getNewsTags() {
    return this.makeRequest('/api/admin/news/tags');
  }

  // Roles API
  async getRoles(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/api/admin/roles${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest(endpoint);
  }

  // Permissions API
  async getPermissions(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/api/admin/permissions${queryString ? `?${queryString}` : ''}`;
    return this.makeRequest(endpoint);
  }
}

export const serverAPI = new ServerAPI();
