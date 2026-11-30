// src/data/dbService.js
import apiClient from '../services/apiClient';
import { initialDatabase } from './mockDatabase';

const FALLBACK_IMAGE = 'https://i.ibb.co/dMYqF4mF/logo.webp';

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
    stock: Number(prod.stock) ?? 0,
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
// 4. USUARIOS, VENTAS, TICKETS & BLOGS
// (Persistidos localmente / servicios complementarios)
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

export const usuarioService = {
  getAll: async () => getDB().usuarios || [],

  login: async (correo, password) => {
    const usuarios = getDB().usuarios || [];
    return usuarios.find((u) => u.correo === correo && u.password === password) || null;
  },

  create: async (nuevoUsuario) => {
    const db = getDB();
    const usuario = { ...nuevoUsuario, id: Date.now(), rol: nuevoUsuario.rol || 'cliente' };
    db.usuarios.push(usuario);
    saveDB(db);
    return usuario;
  },

  update: async (id, datosActualizados) => {
    const db = getDB();
    db.usuarios = db.usuarios.map((u) => (u.id === Number(id) ? { ...u, ...datosActualizados } : u));
    saveDB(db);
  },

  delete: async (id) => {
    const db = getDB();
    db.usuarios = (db.usuarios || []).filter((usuario) => usuario.id !== Number(id));
    saveDB(db);
  },
};

export const ventaService = {
  getAll: async () => getDB().ventas || [],

  getByUsuarioId: async (usuarioId) => (getDB().ventas || []).filter((v) => v.usuarioId === Number(usuarioId)),

  crearOrden: async (datosOrden) => {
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
