import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Global error handling
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ────────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
}

// ── Grocery Items ────────────────────────────────────────────
export const groceryAPI = {
  getAvailable: () => api.get('/grocery'),
  getAll: () => api.get('/grocery/all'),
  getById: (id) => api.get(`/grocery/${id}`),
  getCategories: () => api.get('/grocery/categories'),
  getByCategory: (cat) => api.get(`/grocery/category/${cat}`),
  search: (keyword) => api.get('/grocery/search', { params: { keyword } }),
  create: (data) => api.post('/grocery', data),
  update: (id, data) => api.put(`/grocery/${id}`, data),
  delete: (id) => api.delete(`/grocery/${id}`),
  updateStock: (id, quantity) => api.patch(`/grocery/${id}/stock`, null, { params: { quantity } }),
}

// ── Cart ─────────────────────────────────────────────────────
export const cartAPI = {
  getCart: () => api.get('/cart'),
  addToCart: (itemId, quantity = 1) => api.post('/cart/add', null, { params: { itemId, quantity } }),
  updateQuantity: (cartItemId, quantity) => api.put(`/cart/${cartItemId}`, null, { params: { quantity } }),
  removeItem: (cartItemId) => api.delete(`/cart/${cartItemId}`),
  clearCart: () => api.delete('/cart/clear'),
}

// ── Orders ───────────────────────────────────────────────────
export const orderAPI = {
  placeOrder: (data) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my-orders'),
  getOrder: (id) => api.get(`/orders/${id}`),
  cancelOrder: (id) => api.patch(`/orders/${id}/cancel`),
  getAllOrders: () => api.get('/orders'),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, null, { params: { status } }),
}

export default api
