const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5174';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  token?: string;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorBody = await safeReadJson(response);
    const message = typeof errorBody === 'object' && errorBody !== null && 'message' in errorBody
      ? (errorBody as { message: string }).message
      : response.statusText;
    throw new Error(message || 'Error en la solicitud');
  }

  if (response.status === 204) {
    return null as T;
  }

  return (await safeReadJson(response)) as T;
}

async function safeReadJson(response: Response) {
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export { API_BASE_URL };
