// src/data/dbService.js
import apiClient from '../services/apiClient';
import { initialDatabase } from './mockDatabase';

const FALLBACK_IMAGE = 'https://i.ibb.co/dMYqF4mF/logo.webp';

// El backend actual responde 403/404 a rutas que todavía no existen. Si además
// la API está caída (sin status) preferimos no romper la UI y usar respaldo local.
const esEndpointNoDisponible = (err) => !err?.status || [403, 404, 405, 501].includes(err.status);

// Mapea la estructura de Neon al formato esperado por los componentes del frontend
export function adaptProduct(prod) {
  if (!prod) return null;

  // Extraer URL de imagen si viene como arreglo de objetos [{ urlImagen: ... }]
  let imagenUrl = FALLBACK_IMAGE;
  if (Array.isArray(prod.imagenes) && prod.imagenes.length > 0) {
    imagenUrl = prod.imagenes[0]?.urlImagen || prod.imagenes[0] || FALLBACK_IMAGE;
  } else if (typeof prod.imagen === 'string' && prod.imagen) {
    imagenUrl = prod.imagen;
  }

  const categoriaNombre = prod.categoria?.nombre || (typeof prod.categoria === 'string' ? prod.categoria : 'General');
  const categoriaId = prod.categoria?.id || prod.categoriaId || 1;
  const plataformaNombre = prod.plataforma?.nombre || prod.plataforma || '';
  const regionNombre = prod.regionActivacion?.nombre || prod.regionActivacion || 'Global';

  return {
    ...prod,
    id: Number(prod.id),
    nombre: prod.nombre,
    descripcion: prod.descripcion || '',
    precio: Number(prod.precio) || 0,
    stock: Number(prod.stock) || 0,
    esOferta: Boolean(prod.esOferta),
    categoria: categoriaNombre,
    categoriaId: Number(categoriaId),
    plataforma: plataformaNombre,
    plataformaId: prod.plataforma?.id || prod.plataformaId || null,
    regionActivacion: regionNombre,
    regionActivacionId: prod.regionActivacion?.id || prod.regionActivacionId || null,
    imagen: imagenUrl,
    imagenes: prod.imagenes || [],
  };
}

export function adaptCategory(cat) {
  if (!cat) return null;
  return {
    id: Number(cat.id),
    nombre: cat.nombre,
    descripcion: cat.descripcion || '',
  };
}

// ==========================================
// 1. PRODUCTOS SERVICE (Neon API + Fallback)
// ==========================================
export const productoService = {
  getAll: async () => {
    try {
      const data = await apiClient('/api/v2/products');
      if (Array.isArray(data)) {
        return data.map(adaptProduct);
      }
      return [];
    } catch (err) {
      console.warn('Fallo al obtener productos de Neon, usando fallback local:', err.message);
      return (initialDatabase.productos || []).map(adaptProduct);
    }
  },

  getAllWithCategory: async () => {
    return productoService.getAll();
  },

  getById: async (id) => {
    try {
      const data = await apiClient(`/api/v2/products/${id}`);
      return adaptProduct(data);
    } catch {
      // Intento buscar en lista general
      const all = await productoService.getAll();
      return all.find((p) => p.id === Number(id)) || null;
    }
  },

  getCriticos: async (limiteStock = 5) => {
    const all = await productoService.getAll();
    return all.filter((p) => p.stock <= limiteStock);
  },

  getOfertas: async () => {
    const all = await productoService.getAll();
    return all.filter((p) => p.esOferta);
  },

  // Ajusta el stock contra /api/v2/products/{id}/stock (delta positivo o
  // negativo). Si el endpoint aún no existe devuelve null y el llamador
  // decide si aplica respaldo local.
  ajustarStock: async (id, cantidad) => {
    const delta = Number(cantidad) || 0;
    if (!delta) return null;
    try {
      const actualizado = await apiClient(`/api/v2/products/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ cantidad: delta }),
      });
      return actualizado ? adaptProduct(actualizado) : null;
    } catch (err) {
      if (!esEndpointNoDisponible(err)) throw err;
      return null;
    }
  },

  create: async (nuevoProducto) => {
    const payload = {
      nombre: nuevoProducto.nombre,
      descripcion: nuevoProducto.descripcion || '',
      precio: Number(nuevoProducto.precio) || 0,
      stock: Number(nuevoProducto.stock) || 0,
      esOferta: Boolean(nuevoProducto.esOferta),
      categoriaId: Number(nuevoProducto.categoriaId) || 1,
      plataformaId: Number(nuevoProducto.plataformaId) || 1,
      regionActivacionId: Number(nuevoProducto.regionActivacionId) || 1,
      imagenes: nuevoProducto.imagen ? [nuevoProducto.imagen] : [],
    };
    const created = await apiClient('/api/v2/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return adaptProduct(created);
  },

  update: async (id, productoActualizado) => {
    const payload = {
      nombre: productoActualizado.nombre,
      descripcion: productoActualizado.descripcion || '',
      precio: Number(productoActualizado.precio) || 0,
      stock: Number(productoActualizado.stock) || 0,
      esOferta: Boolean(productoActualizado.esOferta),
      categoriaId: Number(productoActualizado.categoriaId) || 1,
      plataformaId: Number(productoActualizado.plataformaId) || 1,
      regionActivacionId: Number(productoActualizado.regionActivacionId) || 1,
      imagenes: productoActualizado.imagen ? [productoActualizado.imagen] : [],
    };
    const updated = await apiClient(`/api/v2/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return adaptProduct(updated);
  },

  delete: async (id) => {
    return apiClient(`/api/v2/products/${id}`, { method: 'DELETE' });
  },
};

// ==========================================
// 2. CATEGORÍAS SERVICE (Neon API + Fallback)
// ==========================================
export const categoriaService = {
  getAll: async () => {
    try {
      const data = await apiClient('/api/v2/categories');
      if (Array.isArray(data)) {
        return data.map(adaptCategory);
      }
      return [];
    } catch (err) {
      console.warn('Fallo al obtener categorías de Neon, usando fallback local:', err.message);
      return (initialDatabase.categorias || []).map(adaptCategory);
    }
  },

  getById: async (id) => {
    try {
      const data = await apiClient(`/api/v2/categories/${id}`);
      return adaptCategory(data);
    } catch {
      const all = await categoriaService.getAll();
      return all.find((c) => c.id === Number(id)) || null;
    }
  },

  create: async (nuevaCategoria) => {
    const created = await apiClient('/api/v2/categories', {
      method: 'POST',
      body: JSON.stringify({
        nombre: nuevaCategoria.nombre,
        descripcion: nuevaCategoria.descripcion || '',
      }),
    });
    return adaptCategory(created);
  },

  update: async (id, datosActualizados) => {
    const updated = await apiClient(`/api/v2/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        nombre: datosActualizados.nombre,
        descripcion: datosActualizados.descripcion || '',
      }),
    });
    return adaptCategory(updated);
  },

  delete: async (id) => {
    return apiClient(`/api/v2/categories/${id}`, { method: 'DELETE' });
  },
};

// ==========================================
// 3. PLATAFORMAS Y REGIONES (Neon API)
// ==========================================
export const plataformaService = {
  getAll: async () => {
    try {
      return await apiClient('/api/v2/platforms');
    } catch {
      return [
        { id: 1, nombre: 'Steam' },
        { id: 2, nombre: 'Xbox' },
        { id: 3, nombre: 'PlayStation' },
        { id: 4, nombre: 'Nintendo' },
      ];
    }
  },
};

export const regionService = {
  getAll: async () => {
    try {
      return await apiClient('/api/v2/activation-regions');
    } catch {
      return [
        { id: 1, nombre: 'Global' },
        { id: 2, nombre: 'América' },
        { id: 3, nombre: 'Europa' },
      ];
    }
  },
};

// ==========================================
// 4. USUARIOS (Neon API + Fallback local), TICKETS & BLOGS
// ==========================================
const DB_KEY = 'f4a_database';

export const initDB = () => {
  if (!localStorage.getItem(DB_KEY)) {
    localStorage.setItem(DB_KEY, JSON.stringify(initialDatabase));
  }
};

const getDB = () => {
  initDB();
  const db = localStorage.getItem(DB_KEY);
  if (!db) return initialDatabase;
  return JSON.parse(db);
};

const saveDB = (data) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
};

// Normaliza un usuario del backend al formato que usa el frontend
// (rol en minúsculas y dirección agrupada), tolerando variantes de campos.
export function adaptUser(user) {
  if (!user) return null;

  const rolNombre = typeof user.rol === 'string' ? user.rol : user.rol?.nombre;
  // El backend puede devolver "ADMIN", "ROLE_ADMIN" o un objeto { nombre }.
  const rolNormalizado = String(rolNombre || 'CLIENTE').replace(/^ROLE_/i, '').toLowerCase();
  // Nunca conservamos la contraseña (ni su hash) en el estado del frontend.
  const resto = { ...user };
  delete resto.password;

  return {
    ...resto,
    id: Number(user.id),
    nombre: user.nombre || '',
    apellidos: user.apellidos || '',
    correo: user.correo || user.email || '',
    rol: rolNormalizado,
    pais: user.pais || null,
    direccion: {
      calle: user.direccion?.calle || user.calle || '',
      departamento: user.direccion?.departamento || user.departamento || '',
      region: user.direccion?.region || user.region || '',
      comuna: user.direccion?.comuna || user.comuna || '',
      indicaciones: user.direccion?.indicaciones || user.indicaciones || '',
    },
  };
}

// Payload que se envía a /api/v2/users. La contraseña solo se incluye si viene
// y la dirección solo si tiene algún valor, para no borrarla al editar.
const usuarioPayload = (usuario) => {
  const direccion = usuario.direccion || {};
  const payload = {
    nombre: usuario.nombre,
    apellidos: usuario.apellidos,
    correo: usuario.correo,
    ...(usuario.password ? { password: usuario.password } : {}),
    rol: String(usuario.rol || 'cliente').toUpperCase(),
  };

  const camposDireccion = {
    calle: direccion.calle || usuario.calle,
    departamento: direccion.departamento || usuario.departamento,
    region: direccion.region || usuario.region,
    comuna: direccion.comuna || usuario.comuna,
    indicaciones: direccion.indicaciones || usuario.indicaciones,
  };

  Object.entries(camposDireccion).forEach(([campo, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') {
      payload[campo] = valor;
    }
  });

  return payload;
};

const USUARIOS_ENDPOINT = '/api/v2/users';

export const usuarioService = {
  getAll: async () => {
    try {
      const data = await apiClient(USUARIOS_ENDPOINT);
      if (Array.isArray(data)) return data.map(adaptUser).filter(Boolean);
      return getDB().usuarios || [];
    } catch (err) {
      console.warn('Fallo al obtener usuarios de Neon, usando fallback local:', err.message);
      return getDB().usuarios || [];
    }
  },

  login: async (correo, password) => {
    const usuarios = getDB().usuarios || [];
    return usuarios.find((u) => u.correo === correo && u.password === password) || null;
  },

  create: async (nuevoUsuario) => {
    try {
      const creado = await apiClient(USUARIOS_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify(usuarioPayload(nuevoUsuario)),
      });
      return adaptUser(creado);
    } catch (err) {
      if (!esEndpointNoDisponible(err)) throw err;
      console.warn('API de usuarios no disponible, guardando el usuario localmente:', err.message);
    }

    const db = getDB();
    const usuario = { ...nuevoUsuario, id: Date.now(), rol: nuevoUsuario.rol || 'cliente' };
    db.usuarios = db.usuarios || [];
    db.usuarios.push(usuario);
    saveDB(db);
    return adaptUser(usuario);
  },

  update: async (id, datosActualizados) => {
    try {
      const actualizado = await apiClient(`${USUARIOS_ENDPOINT}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(usuarioPayload(datosActualizados)),
      });
      return adaptUser(actualizado);
    } catch (err) {
      if (!esEndpointNoDisponible(err)) throw err;
      console.warn('API de usuarios no disponible, actualizando el usuario localmente:', err.message);
    }

    const db = getDB();
    db.usuarios = (db.usuarios || []).map((u) => (
      Number(u.id) === Number(id) ? { ...u, ...datosActualizados } : u
    ));
    saveDB(db);
    return adaptUser((db.usuarios || []).find((u) => Number(u.id) === Number(id)) || null);
  },

  delete: async (id) => {
    try {
      await apiClient(`${USUARIOS_ENDPOINT}/${id}`, { method: 'DELETE' });
      return;
    } catch (err) {
      if (!esEndpointNoDisponible(err)) throw err;
      console.warn('API de usuarios no disponible, eliminando el usuario localmente:', err.message);
    }

    const db = getDB();
    db.usuarios = (db.usuarios || []).filter((usuario) => Number(usuario.id) !== Number(id));
    saveDB(db);
  },
};

// ==========================================
// 5. ÓRDENES / VENTAS
// Se consumen desde Neon vía /api/v2/orders. Mientras el backend no
// exponga ese endpoint se mantiene el historial local como respaldo:
// - GET  /api/v2/orders      -> lista de órdenes
// - POST /api/v2/orders      -> crea una orden y devuelve la orden creada
// Ver README.md ("Órdenes") para el contrato de datos esperado.
// ==========================================
const ESTADOS_POR_CLAVE = {
  COMPLETADO: 'Completado',
  COMPLETED: 'Completado',
  PAGADO: 'Completado',
  PAID: 'Completado',
  PENDIENTE: 'Pendiente',
  PENDING: 'Pendiente',
  FALLIDO: 'Fallido',
  FAILED: 'Fallido',
  RECHAZADO: 'Fallido',
  CANCELADO: 'Cancelado',
  CANCELLED: 'Cancelado',
  CANCELED: 'Cancelado',
};

export function normalizarEstadoOrden(estado) {
  if (!estado) return 'Pendiente';
  const clave = String(estado).trim().toUpperCase();
  return ESTADOS_POR_CLAVE[clave] || String(estado);
}

const normalizarFecha = (fecha) => {
  if (!fecha) return new Date().toISOString().slice(0, 10);
  const texto = String(fecha);
  return texto.length > 10 ? texto.slice(0, 10) : texto;
};

const imagenDeItem = (item) => {
  const producto = item.producto || {};
  if (item.imagen) return item.imagen;
  if (producto.imagen) return producto.imagen;
  if (Array.isArray(producto.imagenes) && producto.imagenes.length > 0) {
    return producto.imagenes[0]?.urlImagen || producto.imagenes[0] || FALLBACK_IMAGE;
  }
  return FALLBACK_IMAGE;
};

// Normaliza una orden de Neon al formato que consumen las páginas.
// Tolera distintos nombres de campo para no depender de un contrato rígido.
export function adaptOrder(order) {
  if (!order) return null;

  const clienteOrigen = order.cliente || order.usuario || {};
  const itemsOrigen = Array.isArray(order.items)
    ? order.items
    : (order.detalles || order.orderItems || []);

  const items = (Array.isArray(itemsOrigen) ? itemsOrigen : []).map((item) => {
    const producto = item.producto || {};
    const precio = Number(item.precio ?? item.precioUnitario ?? producto.precio ?? 0) || 0;
    const cantidad = Number(item.cantidad ?? 1) || 1;
    return {
      ...item,
      productoId: item.productoId ?? producto.id ?? item.id,
      nombre: item.nombre || item.nombreProducto || producto.nombre || 'Producto',
      precio,
      cantidad,
      subtotal: Number(item.subtotal ?? precio * cantidad) || 0,
      imagen: imagenDeItem(item),
    };
  });

  const totalCalculado = items.reduce((sum, item) => sum + item.subtotal, 0);
  const fechaOrigen = order.fecha || order.fechaCreacion || order.createdAt || order.fechaCompra;

  return {
    ...order,
    id: order.id ?? order.codigo ?? order.numeroOrden ?? '',
    nroBoleta: order.nroBoleta ?? order.numeroBoleta ?? order.boleta ?? order.id ?? '',
    usuarioId: order.usuarioId ?? order.usuario?.id ?? null,
    fecha: normalizarFecha(fechaOrigen),
    fechaOrden: fechaOrigen || null,
    cliente: {
      nombre: order.clienteNombre || order.nombreCliente || clienteOrigen.nombre || clienteOrigen.nombreCompleto || 'Sin nombre',
      correo: order.clienteCorreo || clienteOrigen.correo || clienteOrigen.email || '',
      calle: clienteOrigen.calle || clienteOrigen.direccion || '',
      departamento: clienteOrigen.departamento || '',
      region: clienteOrigen.region || '',
      comuna: clienteOrigen.comuna || '',
      indicaciones: clienteOrigen.indicaciones || '',
    },
    items,
    total: Number(order.total ?? order.montoTotal ?? totalCalculado) || 0,
    estado: normalizarEstadoOrden(order.estado ?? order.status),
  };
}

const ordenesLocales = () => getDB().ventas || [];

const ordenarOrdenes = (ordenes) => [...ordenes].sort((a, b) => {
  const fechaA = new Date(a.fechaOrden || a.fecha || 0).getTime() || 0;
  const fechaB = new Date(b.fechaOrden || b.fecha || 0).getTime() || 0;
  return fechaA - fechaB;
});

const crearOrdenLocal = (datosOrden) => {
  const db = getDB();
  const nuevaOrden = {
    id: `ORDER${Math.floor(10000 + Math.random() * 90000)}`,
    nroBoleta: Math.floor(20240000 + Math.random() * 10000),
    fecha: new Date().toISOString().split('T')[0],
    ...datosOrden,
  };

  if (Array.isArray(nuevaOrden.items)) {
    nuevaOrden.items.forEach((item) => {
      const prod = db.productos.find((p) => p.id === item.productoId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.cantidad);
      }
    });
  }

  db.ventas = db.ventas || [];
  db.ventas.push(nuevaOrden);
  saveDB(db);
  return nuevaOrden;
};

export const ventaService = {
  getAll: async () => {
    const locales = ordenesLocales();
    try {
      const data = await apiClient('/api/v2/orders');
      if (!Array.isArray(data)) return ordenarOrdenes(locales);

      const remotas = data.map(adaptOrder).filter(Boolean);
      const idsRemotos = new Set(remotas.map((orden) => String(orden.id)));
      // Conserva las órdenes históricas creadas en este navegador antes de
      // que existiera el endpoint, evitando duplicarlas si ya vienen de Neon.
      const soloLocales = locales
        .filter((orden) => !idsRemotos.has(String(orden.id)))
        .map(adaptOrder);

      return ordenarOrdenes([...remotas, ...soloLocales]);
    } catch (err) {
      console.warn('Fallo al obtener órdenes de Neon, usando historial local:', err.message);
      return ordenarOrdenes(locales);
    }
  },

  getByUsuarioId: async (usuarioId) => {
    const ordenes = await ventaService.getAll();
    return ordenes.filter((orden) => Number(orden.usuarioId) === Number(usuarioId));
  },

  crearOrden: async (datosOrden) => {
    try {
      const creada = await apiClient('/api/v2/orders', {
        method: 'POST',
        body: JSON.stringify(datosOrden),
      });
      // Un 2xx sin cuerpo (204) sigue siendo una creación exitosa.
      return adaptOrder(creada);
    } catch (err) {
      if (!esEndpointNoDisponible(err)) throw err;
      console.warn('API de órdenes no disponible, guardando la orden localmente:', err.message);
    }

    const ordenLocal = crearOrdenLocal(datosOrden);

    // El respaldo local ya descontó stock en localStorage. Si el backend ya
    // expone el ajuste de stock, lo sincronizamos también con Neon.
    (ordenLocal.items || []).forEach((item) => {
      productoService
        .ajustarStock(item.productoId, -Math.abs(Number(item.cantidad) || 0))
        .catch((err) => console.warn('No se pudo sincronizar el stock con Neon:', err.message));
    });

    return adaptOrder(ordenLocal);
  },
};

export const ticketService = {
  getAll: async () => getDB().tickets || [],

  create: async (datosTicket) => {
    const db = getDB();
    db.tickets = db.tickets || [];
    const ticket = {
      id: `TICKET-${Date.now()}`,
      fecha: new Date().toISOString(),
      estado: 'Pendiente',
      ...datosTicket,
    };
    db.tickets.unshift(ticket);
    saveDB(db);
    return ticket;
  },

  updateStatus: async (id, estado) => {
    const db = getDB();
    db.tickets = (db.tickets || []).map((ticket) => (ticket.id === id ? { ...ticket, estado } : ticket));
    saveDB(db);
  },
};

export const blogService = {
  getAll: async () => getDB().blogs || [],
  getById: async (id) => (getDB().blogs || []).find((b) => String(b.id) === String(id)),
};
