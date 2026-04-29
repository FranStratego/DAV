import api from './api'

export const authService = {
  login:  (credentials) => api.post('/auth/login', credentials),
  loginGoogle: (credential) => api.post('/auth/google', { credential }),
  refresh: ()           => api.post('/auth/refresh'),
  logout:  ()           => api.post('/auth/logout'),
  me:      ()           => api.get('/auth/me'),
  setup:   (data)       => api.post('/auth/setup', data),
  registerUser: (data)  => api.post('/auth/register', data),
}

export const companiesService = {
  list:         (params) => api.get('/companies', { params }),
  get:          (id)     => api.get(`/companies/${id}`),
  create:       (data)   => api.post('/companies', data),
  update:       (id, data) => api.put(`/companies/${id}`, data),
  setStatus:    (id, status) => api.patch(`/companies/${id}/status`, { status }),
}

export const usersService = {
  list:      (params)      => api.get('/users', { params }),
  get:       (id)          => api.get(`/users/${id}`),
  update:    (id, data)    => api.put(`/users/${id}`, data),
  setStatus: (id, status)  => api.patch(`/users/${id}/status`, { status }),
  remove:    (id)          => api.delete(`/users/${id}`),
}

export const catalogsService = {
  list:      (params)      => api.get('/catalogs', { params }),
  get:       (id)          => api.get(`/catalogs/${id}`),
  create:    (data)        => api.post('/catalogs', data),
  update:    (id, data)    => api.put(`/catalogs/${id}`, data),
  setStatus: (id, status)  => api.patch(`/catalogs/${id}/status`, { status }),
}
