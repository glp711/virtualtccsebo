const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333/api';

interface FetchOptions extends RequestInit {
  token?: string;
}

async function request<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { token, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Erro na requisição');
  }

  return data;
}

export const api = {
  // Auth
  register: (body: { name: string; email: string; password: string; role: string }) =>
    request<{ user: any; token: string }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request<{ user: any; token: string }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  me: (token: string) =>
    request<{ user: any }>('/auth/me', { token }),

  // Stores
  listStores: () =>
    request<{ stores: any[] }>('/stores'),

  getStore: (slug: string) =>
    request<{ store: any }>(`/stores/${slug}`),

  createStore: (token: string, body: any) =>
    request<{ store: any }>('/stores', { method: 'POST', body: JSON.stringify(body), token }),

  updateStore: (token: string, id: string, body: any) =>
    request<{ store: any }>(`/stores/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),

  // Books
  listBooks: (storeId: string) =>
    request<{ books: any[] }>(`/stores/${storeId}/books`),

  createBook: (token: string, storeId: string, body: any) =>
    request<{ book: any }>(`/stores/${storeId}/books`, { method: 'POST', body: JSON.stringify(body), token }),

  updateBook: (token: string, id: string, body: any) =>
    request<{ book: any }>(`/books/${id}`, { method: 'PUT', body: JSON.stringify(body), token }),

  deleteBook: (token: string, id: string) =>
    request<{ message: string }>(`/books/${id}`, { method: 'DELETE', token }),

  // Search
  search: (query: string, filters?: Record<string, string>) => {
    const params = new URLSearchParams({ q: query, ...filters });
    return request<{ total: number; stores: any[] }>(`/search?${params}`);
  },

  // Reviews
  getReviews: (storeId: string) =>
    request<{ reviews: any[]; avgRating: number; total: number }>(`/stores/${storeId}/reviews`),

  createReview: (token: string, storeId: string, body: { rating: number; comment?: string }) =>
    request<{ review: any }>(`/stores/${storeId}/reviews`, { method: 'POST', body: JSON.stringify(body), token }),

  // Wishlist
  getWishlist: (token: string) =>
    request<{ wishlist: any[] }>('/wishlist', { token }),

  addToWishlist: (token: string, body: { title: string; author?: string }) =>
    request<{ item: any; matchesFound: number }>('/wishlist', { method: 'POST', body: JSON.stringify(body), token }),

  removeFromWishlist: (token: string, id: string) =>
    request<{ message: string }>(`/wishlist/${id}`, { method: 'DELETE', token }),

  // Admin
  getStats: (token: string) =>
    request<{ stats: any }>('/admin/stats', { token }),

  getPendingStores: (token: string) =>
    request<{ stores: any[] }>('/admin/stores/pending', { token }),

  approveStore: (token: string, id: string) =>
    request<{ store: any }>(`/admin/stores/${id}/approve`, { method: 'PUT', token }),

  deleteStore: (token: string, id: string) =>
    request<{ message: string }>(`/admin/stores/${id}`, { method: 'DELETE', token }),

  // Upload
  upload: async (token: string, file: File, folder: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const res = await fetch(`${API_URL}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erro no upload');
    return data as { url: string };
  },
};
