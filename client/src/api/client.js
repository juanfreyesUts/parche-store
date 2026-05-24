const BASE_URL = '/api';

async function request(path, { token, ...options } = {}) {
  const isForm = options.body instanceof FormData;
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(isForm ? {} : options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const error = new Error(data.error || `Error ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return res.status === 204 ? null : res.json();
}

// --- Público ---
export const api = {
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (slug) => request(`/products/${slug}`),
  getCategories: () => request('/categories'),
};

// --- Autenticación ---
export const authApi = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login:    (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  me:       (token) => request('/auth/me', { token }),
};

// --- Gestión de usuarios (requiere JWT de super_admin) ---
export const usersApi = {
  list:       (token) => request('/users', { token }),
  updateRole: (token, id, role) => request(`/users/${id}`, { token, method: 'PATCH', body: JSON.stringify({ role }) }),
};

// --- Admin de catálogo (requiere JWT de super_admin o admin) ---
export const adminApi = {
  listProducts:   (token) => request('/admin/products', { token }),
  listCategories: (token) => request('/admin/categories', { token }),
  createProduct:  (token, data) => request('/admin/products', { token, method: 'POST', body: JSON.stringify(data) }),
  updateProduct:  (token, id, data) => request(`/admin/products/${id}`, { token, method: 'PATCH', body: JSON.stringify(data) }),
  deleteProduct:  (token, id) => request(`/admin/products/${id}`, { token, method: 'DELETE' }),
  uploadImage:    (token, id, file) => {
    const form = new FormData();
    form.append('image', file);
    return request(`/admin/products/${id}/image`, { token, method: 'POST', body: form });
  },
  removeImage:    (token, id) => request(`/admin/products/${id}/image`, { token, method: 'DELETE' }),
};
