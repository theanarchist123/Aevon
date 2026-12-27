/** Small fetch wrapper: base URL, auth header and readable errors in one place. */
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const TOKEN_KEY = 'aevon.token';

export const token = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (value) => localStorage.setItem(TOKEN_KEY, value),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const assetUrl = (path) => (path ? `${API_URL}${path}` : null);

async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  if (token.get()) headers.Authorization = `Bearer ${token.get()}`;
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      signal,
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token.get()) window.dispatchEvent(new Event('aevon:unauthorized'));
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export const api = {
  signup: (body) => request('/auth/signup', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),

  posts: (params, signal) => request(`/posts?${new URLSearchParams(params)}`, { signal }),
  post: (id) => request(`/posts/${id}`),
  createPost: (form) => request('/posts', { method: 'POST', body: form }),
  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  like: (id, liked) => request(`/posts/${id}/like`, { method: liked ? 'PUT' : 'DELETE' }),
  likes: (id) => request(`/posts/${id}/likes`),
  comments: (id) => request(`/posts/${id}/comments`),
  addComment: (id, text) => request(`/posts/${id}/comments`, { method: 'POST', body: { text } }),

  rewards: (since) => request(`/users/me/rewards?since=${encodeURIComponent(since)}`),
  leaderboard: () => request('/users/leaderboard'),
  profile: (id) => request(`/users/${id}`),
  follow: (id, following) => request(`/users/${id}/follow`, { method: following ? 'PUT' : 'DELETE' }),
};
