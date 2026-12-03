import axios from 'axios';

export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const api = axios.create({ baseURL: `${API}/api` });

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/';
}

export function requireRole(role: string): boolean {
  const u = localStorage.getItem('user');
  if (!u || JSON.parse(u).role !== role) {
    window.location.href = '/';
    return false;
  }
  return true;
}
