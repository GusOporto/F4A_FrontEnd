// src/services/apiClient.js
import { obtenerSesion } from './authService';

const API_URL = import.meta.env.VITE_API_URL ?? 'https://f4a-backend.onrender.com';

export async function apiClient(endpoint, options = {}) {
  const sesion = obtenerSesion();
  const headers = {
    'Content-Type': 'application/json',
    ...(sesion?.token ? { Authorization: `Bearer ${sesion.token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMsg = data?.message || data?.mensaje || data?.error || `Error ${response.status}: Solicitud fallida`;
    throw new Error(errorMsg);
  }

  return data;
}

export default apiClient;
