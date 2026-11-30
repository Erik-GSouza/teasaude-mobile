const API_URL = 'https://teasaude-backend.onrender.com/api';

export async function apiRequest(
  endpoint,
  { method = 'GET', body, token } = {}
) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.message || data?.mensagem || `Erro HTTP ${response.status}`
    );

    error.status = response.status;

    throw error;
  }

  return data;
}