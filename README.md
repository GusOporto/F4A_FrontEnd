# F4A — Tienda de productos digitales

Proyecto de tienda online para videojuegos, software, suscripciones y llaves digitales. La interfaz está construida con React y organizada con componentes reutilizables inspirados en Atomic Design, conectada en tiempo real a una API REST respaldada por PostgreSQL en Neon.

## Tecnologías

- **Frontend:** React 19, JavaScript (ESModules)
- **Bundler y Servidor:** Vite
- **Enrutamiento:** React Router (SPA)
- **Estilos:** Bootstrap 5 y CSS personalizado moderno (Dark theme, glassmorphism, gradientes con degradados de transparencia)
- **Backend / Persistencia:** API REST (Spring Boot) alojada en Render y base de datos relacional PostgreSQL en Neon
- **Testing:** Jasmine, Karma (Chromium Headless) y React Testing Library

## Requisitos

- Node.js 20 o superior
- npm

## Configuración y Variables de Entorno

El proyecto se comunica con la API mediante la variable de entorno `VITE_API_URL`. Crea un archivo `.env` en la raíz del proyecto (si no existe):

```env
VITE_API_URL=https://f4a-backend.onrender.com
```

> **Nota:** Si la API no está disponible o tarda en responder (por ejemplo, arranque en frío en servicios como Render), el frontend cuenta con fallbacks locales seguros para evitar caídas de la interfaz.

## Instalación y ejecución

Clona el repositorio e instala sus dependencias:

```bash
git clone https://github.com/GKapppaa/F4A_V2.git
cd F4A_V2
npm install
```

Inicia el servidor de desarrollo:

```bash
npm run dev
```

Vite mostrará la dirección local en la terminal (usualmente `http://localhost:5173`).

## Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia Vite en modo desarrollo. |
| `npm run build` | Genera la compilación optimizada de producción en `dist/`. |
| `npm run preview` | Previsualiza localmente la compilación de producción. |
| `npm test` | Ejecuta las pruebas unitarias Jasmine con Karma y Chromium Headless. |
| `npm run test:watch` | Modo observador de pruebas unitarias. |
| `npm run lint` | Análisis estático de código con ESLint. |

## Funcionalidades actuales

- **Conexión a API REST & Neon DB:**
  - Consulta y administración directa de productos (`/api/v2/products`).
  - Consulta y administración directa de categorías (`/api/v2/categories`).
  - Consulta de regiones y plataformas de activación.
  - Autenticación con JWT Bearer (`/api/v1/auth/login` y `/api/v1/auth/register`).
  - Gestión de usuarios contra `/api/v2/users` (con respaldo local si el endpoint no existe).
- **Navegación y Catálogo:**
  - Tarjetas de bienvenida con imágenes temáticas (GTA VI, categorías de juegos, software, suscripciones y llaves aleatorias) con degradados de transparencia de izquierda a derecha.
  - Indicadores de carga asíncrona ("Cargando categorías...", "Buscando productos...") para una experiencia fluida sin falsos estados vacíos.
  - Filtros dinámicos por categorías, detalles de producto y sección de ofertas especiales.
  - Buscador global por nombre, categoría y descripción en `/buscar`.
- **Panel Administrativo (`/admin`):**
  - CRUD completo de productos y categorías interactuando con la API y persistencia en base de datos.
  - Visualización de stock crítico, reportes de categorías y gestión de usuarios y tickets.
  - Órdenes desde `/api/v2/orders`, usuarios desde `/api/v2/users` y stock sincronizado con Neon; todo se refresca al volver a la pestaña o con los botones “Actualizar”.
- **Carrito y Compras:**
  - Carrito tolerante a fallos persistido localmente (`f4a_cart`).
  - Control de límites según el stock disponible del producto.
  - Simulación de checkout con generación de boletas y órdenes de compra.
- **Blog y Soporte:**
  - Sección de blog con artículos y vistas de detalle.
  - Formulario de contacto integrado con generación de tickets.

## Estructura del proyecto

```text
src/
├── assets/             # Imágenes optimizadas (juegos, software, logos, banners)
├── components/
│   ├── atoms/          # Primitivas: Button, Input, Text, Image, Enlaces, Logo
│   ├── molecules/      # Composiciones: SearchBar, NavElement, AuthDropdown
│   ├── organisms/      # Módulos: Header, Footer, FAQ, ProductCard
│   └── templates/      # Layout principal (MainLayout)
├── pages/              # Vistas: Home, Categories, CategoryDetail, ProductDetail, Search, Cart, Admin, Blog, etc.
├── services/           # apiClient (fetch centralizado + JWT), authService, cartService
├── data/               # dbService (adaptadores y conexión API) y datos de respaldo
├── styles/             # Hojas de estilo modulares por átomos, moléculas, organismos y páginas
└── test/               # Pruebas unitarias
```

## Integraciones preparadas (órdenes, usuarios y stock)

El frontend ya consume estos endpoints, pero **el backend todavía no los implementa** (solo existen productos, categorías, auth, etc.). Mientras no existan, cada servicio mantiene su respaldo local (`localStorage`) para no romper la aplicación. Cuando el backend los exponga, los datos quedarán en Neon y serán visibles desde cualquier dispositivo.

> **Permisos:** el `SecurityConfig` actual del backend deja `POST /api/v2/orders` y `PATCH /api/v2/products/{id}/stock` detrás de `hasRole("ADMIN")`. Para que el checkout de clientes/invitados funcione, esas dos rutas deben permitir el flujo de compra (público o autenticado como `CLIENTE`). Las rutas `/api/v2/users` sí deben quedar restringidas a `ADMIN`.

### Órdenes

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/v2/orders` | Devuelve el listado de órdenes (idealmente ordenado por fecha ascendente). |
| `POST` | `/api/v2/orders` | Crea una orden y devuelve la orden creada. |

Payload que envía el frontend en `POST`:

```json
{
  "cliente": {
    "nombre": "Nombre Apellido",
    "correo": "cliente@example.com",
    "calle": "Av. Siempre Viva 123",
    "departamento": "Depto 4",
    "region": "Región Metropolitana",
    "comuna": "Santiago",
    "indicaciones": ""
  },
  "items": [
    {
      "productoId": 101,
      "nombre": "Minecraft",
      "precio": 13450,
      "cantidad": 2,
      "subtotal": 26900,
      "imagen": "https://..."
    }
  ],
  "total": 26900,
  "estado": "Completado"
}
```

El adaptador `adaptOrder()` en `src/data/dbService.js` acepta variantes habituales del backend (`items`/`detalles`, `nroBoleta`/`numeroBoleta`, `total`/`montoTotal`, `estado`/`status`, fechas ISO, etc.). Si el endpoint responde `403`, `404`, `405` o la API está caída, la orden se guarda localmente para no romper el checkout.

> **Nota:** el checkout actual permite comprar como invitado, por lo que el endpoint de creación debe aceptar órdenes con o sin JWT. Además, el descuento de stock debe realizarlo el backend dentro de la misma transacción de creación de la orden.

### Usuarios

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/v2/users` | Lista los usuarios registrados (incluye los creados con `/api/v1/auth/register`). |
| `POST` | `/api/v2/users` | Crea un usuario desde el panel administrador. |
| `PUT` | `/api/v2/users/{id}` | Actualiza los datos de un usuario. |
| `DELETE` | `/api/v2/users/{id}` | Elimina un usuario. |

Payload que envía el frontend en `POST`/`PUT`:

```json
{
  "nombre": "Ana",
  "apellidos": "Pérez",
  "correo": "ana@example.com",
  "password": "solo-en-creacion-o-si-se-cambia",
  "rol": "CLIENTE",
  "calle": "",
  "departamento": "",
  "region": "",
  "comuna": "",
  "indicaciones": ""
}
```

El adaptador `adaptUser()` normaliza el rol (`ADMIN` → `admin`, `CLIENTE` → `cliente`) y agrupa la dirección. El backend debe hashear la contraseña; si recibe un `PUT` sin `password`, debe conservar la actual. Por ahora `usuarioService` usa el listado local cuando el endpoint no está disponible.

### Stock

| Método | Ruta | Descripción |
| --- | --- | --- |
| `PATCH` | `/api/v2/products/{id}/stock` | Ajusta el stock con un delta: `{ "cantidad": -2 }` descuenta 2 unidades. Devuelve el producto actualizado. |

El frontend llama a este endpoint **solo cuando la creación de la orden cayó al respaldo local** (es decir, mientras `/api/v2/orders` no exista). Cuando exista el endpoint de órdenes, se espera que sea el backend quien descuente el stock de forma atómica y el frontend dejará de usar este ajuste. El panel admin refresca el stock al recuperar el foco o con el botón “Actualizar stock”.

## Pruebas

Las pruebas se ejecutan con **Jasmine + Karma** en Chromium Headless y React Testing Library.

```bash
npm test
```

## Responsividad

Diseño adaptable basado en el sistema de cuadrícula de Bootstrap 5 complementado con CSS moderno. Optimizado para dispositivos móviles, tablets y escritorios.
