import api from './axios';

export const aiApi = {
  status: () => api.get('/ai/status').then((r) => r.data),
  generateTitles: (payload) => api.post('/ai/generate-title', payload).then((r) => r.data),
  generateContent: (payload) => api.post('/ai/generate-content', payload).then((r) => r.data),
  summarize: (payload) => api.post('/ai/summarize', payload).then((r) => r.data),
  seoAnalyze: (payload) => api.post('/ai/seo-analyze', payload).then((r) => r.data),
  suggestTags: (payload) => api.post('/ai/suggest-tags', payload).then((r) => r.data),
};
