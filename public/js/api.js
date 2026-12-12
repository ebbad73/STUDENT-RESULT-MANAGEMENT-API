const API_BASE = '/api';

const apiRequest = async (url, options = {}) => {
  const response = await fetch(`${API_BASE}${url}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    throw error;
  }

  return data;
};

const getCurrentUser = async () => {
  try {
    const { user } = await apiRequest('/auth/me');
    return user;
  } catch (error) {
    return null;
  }
};

const logout = async () => {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } finally {
    window.location.href = 'login.html';
  }
};

const requireAuth = async () => {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
};

const redirectIfLoggedIn = async () => {
  const user = await getCurrentUser();
  if (user) {
    window.location.href = 'dashboard.html';
  }
};
