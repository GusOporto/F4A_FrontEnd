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
    const error = new Error(errorMsg);
    // Permite a los servicios distinguir un endpoint inexistente (404/405)
    // de un error real de negocio (401, 500, etc.).
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export default apiClient;
