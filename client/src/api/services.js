import api from './axios';

export const uploadApi = {
  status: () => api.get('/upload/status').then((r) => r.data),
  getAuth: () => api.get('/upload/auth').then((r) => r.data),
  remove: (fileId) => api.delete(`/upload/${fileId}`).then((r) => r.data),
};

export const adminApi = {
  stats: () => api.get('/admin/stats').then((r) => r.data),
  users: () => api.get('/admin/users').then((r) => r.data),
  updateRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }).then((r) => r.data),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/status`).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
  posts: () => api.get('/admin/posts').then((r) => r.data),
  comments: () => api.get('/admin/comments').then((r) => r.data),
};
