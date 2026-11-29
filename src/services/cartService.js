const CART_KEY = 'f4a_cart';

export const CART_CHANGED_EVENT = 'f4a:cart-changed';

// Lectura tolerante: un carrito corrupto no debe romper el catálogo.
const readCart = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

const writeCart = (cart) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    // El evento 'storage' no se dispara en la misma pestaña que escribe,
    // así que avisamos explícitamente al Header (y a cualquier otro subscriptor).
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(CART_CHANGED_EVENT, { detail: cart }));
    }
};

export const cartService = {
    getItems: readCart,

    save: (cart) => {
        writeCart(cart);
        return cart;
    },

    addItem: (producto, cantidad = 1) => {
        const cart = readCart();
        const stock = Number.isFinite(producto.stock) ? producto.stock : Infinity;
        if (stock <= 0 || cantidad <= 0) return cart;

        const index = cart.findIndex((item) => item.id === producto.id);
        if (index >= 0) {
            const actual = Number(cart[index].cantidad) || 1;
            cart[index].cantidad = Math.min(stock, actual + cantidad);
        } else {
            cart.push({ ...producto, cantidad: Math.min(stock, cantidad) });
        }

        writeCart(cart);
        return cart;
    },

    clear: () => {
        writeCart([]);
    },
};
