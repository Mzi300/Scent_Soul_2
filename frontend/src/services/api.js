import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://scent.livenetstudios.co.za/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((response) => {
  // Handle Laravel Pagination: map 'data' array to 'results' for legacy frontend compatibility
  if (response.data && response.data.data && Array.isArray(response.data.data) && response.data.current_page) {
    response.data.results = response.data.data;
  }
  return response;
}, (error) => {
  return Promise.reject(error);
});

export const productAPI = {
  getProducts: (params) => api.get('/products', { params }),
  getBrands: () => api.get('/products/brands'),
  getProduct: (slug) => api.get(`/products/${slug}`),
  getCategories: () => api.get('/categories'),
  createCategory: (formData) => api.post('/categories', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateCategory: (id, formData) => api.patch(`/categories/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
  getColors: () => api.get('/colors'),
  createColor: (data) => api.post('/colors', data),
  getSizes: () => api.get('/sizes'),
  createSize: (data) => api.post('/sizes', data),
  createProduct: (data) => api.post('/products', data),
  updateProduct: (identifier, data) => api.put(`/products/${identifier}`, data),
  deleteProduct: (identifier) => api.delete(`/products/${identifier}`),
  createProductImage: (formData) =>
    api.post('/product-images', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateProductImage: (id, data) => api.patch(`/product-images/${id}`, data),
  deleteProductImage: (id) => api.delete(`/product-images/${id}`),
  generateDescriptionFromImage: (formData) =>
    api.post('/ai/product-description', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getSiteSettings: () => api.get('/site-settings'),
  updateSiteSettings: (formData) =>
    api.put('/site-settings', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  subscribeNewsletter: (email) => api.post('/newsletter/subscribe', { email }),
};

export const authAPI = {
  login: (credentials) => api.post('/login', credentials),
  googleLogin: (accessToken) => api.post('/google-login', { access_token: accessToken }),
  facebookLogin: (accessToken) => api.post('/facebook-login', { access_token: accessToken }),
  register: (data) => api.post('/register', data),
  getProfile: () => api.get('/profile'),
  updateProfile: (data) => api.patch('/profile', data),
  changePassword: (data) => api.post('/auth/password/change', data),
  getLoyaltyHistory: () => api.get('/loyalty'),
};

export const orderAPI = {
  getOrders: () => api.get('/orders'),
  createOrder: (data) => api.post('/orders', data),
  updateOrderStatus: (id, status, trackingData = {}) =>
    api.patch(`/orders/${id}/status`, { status, ...trackingData }),
};

export const adminAPI = {
  // Users
  getUsers: () => api.get('/admin/users'),
  updateUser: (id, data) => api.patch(`/admin/users/${id}`, data),
  adjustPoints: (id, delta, reason) => api.post(`/admin/users/${id}/adjust_points`, { delta, reason }),
  toggleStaff: (id) => api.post(`/admin/users/${id}/toggle_staff`),
  broadcastNewsletter: (subject, message) => api.post('/admin/newsletter/broadcast', { subject, message }),
  // Stats helper (derived from existing endpoints)
  getStats: async () => {
    const [products, orders, users] = await Promise.all([
      api.get('/products'),
      api.get('/orders'),
      api.get('/admin/users'),
    ]);
    const prodList = products.data.results || products.data;
    const orderList = orders.data.results || orders.data;
    const userList = users.data.results || users.data;
    const revenue = orderList
      .filter(o => o.status !== 'CANCELLED')
      .reduce((s, o) => s + parseFloat(o.total_amount || 0), 0);
    return { products: prodList.length, orders: orderList.length, customers: userList.length, revenue };
  },
};

export const analyticsAPI = {
  log: (path) => {
    // Session ID persistence
    let sid = localStorage.getItem('soul_session_id');
    if (!sid) {
      sid = 'sid_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('soul_session_id', sid);
    }
    return api.post('/analytics/log', { path, session_id: sid, referrer: document.referrer });
  },
  getSummary: () => api.get('/analytics/summary'),
};

export { api };
export default api;
