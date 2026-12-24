import api from './axios';

export const postsApi = {
  list: (params) => api.get('/posts', { params }).then((r) => r.data),
  meta: () => api.get('/posts/meta').then((r) => r.data),
  mine: () => api.get('/posts/mine').then((r) => r.data),
  getBySlug: (slug, params) => api.get(`/posts/${slug}`, { params }).then((r) => r.data),
  getById: (id) => api.get(`/posts/id/${id}`).then((r) => r.data),
  create: (payload) => api.post('/posts', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/posts/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/posts/${id}`).then((r) => r.data),
  toggleLike: (id) => api.post(`/posts/${id}/like`).then((r) => r.data),
};
