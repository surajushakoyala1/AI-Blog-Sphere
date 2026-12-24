import api from './axios';

export const commentsApi = {
  list: (postId) => api.get(`/posts/${postId}/comments`).then((r) => r.data),
  create: (postId, content) => api.post(`/posts/${postId}/comments`, { content }).then((r) => r.data),
  update: (commentId, content) => api.put(`/comments/${commentId}`, { content }).then((r) => r.data),
  remove: (commentId) => api.delete(`/comments/${commentId}`).then((r) => r.data),
};
