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
- **Navegación y Catálogo:**
  - Tarjetas de bienvenida con imágenes temáticas (GTA VI, categorías de juegos, software, suscripciones y llaves aleatorias) con degradados de transparencia de izquierda a derecha.
  - Indicadores de carga asíncrona ("Cargando categorías...", "Buscando productos...") para una experiencia fluida sin falsos estados vacíos.
  - Filtros dinámicos por categorías, detalles de producto y sección de ofertas especiales.
  - Buscador global por nombre, categoría y descripción en `/buscar`.
- **Panel Administrativo (`/admin`):**
  - CRUD completo de productos y categorías interactuando con la API y persistencia en base de datos.
  - Visualización de stock crítico, reportes de categorías y gestión de usuarios y tickets.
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

## Pruebas

Las pruebas se ejecutan con **Jasmine + Karma** en Chromium Headless y React Testing Library.

```bash
npm test
```

## Responsividad

Diseño adaptable basado en el sistema de cuadrícula de Bootstrap 5 complementado con CSS moderno. Optimizado para dispositivos móviles, tablets y escritorios.
