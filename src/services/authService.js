const API_URL = import.meta.env.VITE_API_URL ?? 'https://f4a-backend.onrender.com';
const SESSION_KEY = 'f4a_session';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  const body = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.mensaje || 'No se pudo completar la solicitud');
  }
  return body;
}

export function registrar({ nombre, apellidos, correo, password }) {
  return request('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({ nombre, apellidos, correo, password }),
  });
}

export function login(correo, password) {
  return request('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo, password }),
  });
}

export function guardarSesion(respuesta) {
  const sesion = {
    token: respuesta.token,
    correo: respuesta.correo,
    nombre: respuesta.nombre || '',
    apellidos: respuesta.apellidos || '',
    rol: String(respuesta.rol || '').toUpperCase(),
    expiraEn: Date.now() + (respuesta.expiraEnSegundos ?? 3600) * 1000,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sesion));
  return sesion;
}

export function obtenerSesion() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const sesion = JSON.parse(raw);
    if (!sesion?.token) return null;                       // invalida sesiones viejas
    if (sesion.expiraEn && Date.now() > sesion.expiraEn) { // token vencido
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return sesion;
  } catch {
    return null;
  }
}

export function cerrarSesion() {
  localStorage.removeItem(SESSION_KEY);
}