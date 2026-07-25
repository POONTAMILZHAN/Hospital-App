import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api/v1` : '/api/v1'

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('/auth/')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export const authApi = {
  login: (data) => api.post('/auth/login', data),
  signup: (data) => api.post('/auth/signup', data),
  me: () => api.get('/auth/me'),
  updateMe: (data) => api.patch('/auth/me', data),
}

export const doctorsApi = {
  list: (params) => api.get('/doctors', { params }),
  get: (id) => api.get(`/doctors/${id}`),
  specialties: () => api.get('/doctors/specialties'),
  slots: (id, date) => api.get(`/doctors/${id}/slots`, { params: { target_date: date } }),
  create: (data) => api.post('/doctors', data),
  me: () => api.get('/doctors/me'),
  updateMe: (data) => api.patch('/doctors/me', data),
  addAvailability: (data) => api.post('/doctors/me/availability', data),
  removeAvailability: (id) => api.delete(`/doctors/me/availability/${id}`),
  reviews: (id) => api.get(`/reviews/doctor/${id}`),
}

export const appointmentsApi = {
  book: (data) => api.post('/appointments', data),
  list: (params) => api.get('/appointments', { params }),
  get: (id) => api.get(`/appointments/${id}`),
  update: (id, data) => api.patch(`/appointments/${id}`, data),
  cancel: (id) => api.delete(`/appointments/${id}`),
  createPrescription: (id, data) => api.post(`/appointments/${id}/prescription`, data),
  getPrescription: (id) => api.get(`/appointments/${id}/prescription`),
}

export const reviewsApi = {
  create: (data) => api.post('/reviews', data),
}

export const notificationsApi = {
  list: (unread) => api.get('/notifications', { params: { unread_only: unread } }),
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
}

export const adminApi = {
  stats: () => api.get('/admin/stats'),
  users: () => api.get('/admin/users'),
  trend: (days = 7) => api.get('/admin/appointments/trend', { params: { days } }),
}

export default api
