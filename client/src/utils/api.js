export function getToken() {
  return localStorage.getItem('vq_token');
}

export function setAuthSession(token, user) {
  localStorage.setItem('vq_token', token);
  localStorage.setItem('vq_user', JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem('vq_token');
  localStorage.removeItem('vq_user');
}

export function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('vq_user') || 'null');
  } catch {
    return null;
  }
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const res = await fetch(path, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/pdf')) {
    if (!res.ok) throw new Error('Failed to download PDF');
    return res.blob();
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
