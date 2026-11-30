import { useState, useEffect } from 'react';
import Text from '../components/atoms/Text';
import { productoService } from '../data/dbService';
import ProductCard from '../components/organisms/ProductCard';
import { cartService } from '../services/cartService';

function OffersPage({ isLoggedIn }) {
    const [ofertas, setOfertas] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        productoService.getAllWithCategory()
            .then((productos) => {
                if (isMounted) {
                    setOfertas(productos.filter((producto) => producto.esOferta));
                    setLoading(false);
                }
            })
            .catch(() => {
                if (isMounted) setLoading(false);
            });
        return () => { isMounted = false; };
    }, []);

    const handleAgregarAlCarrito = (producto) => {
        cartService.addItem(producto, 1);
        alert(`¡Producto "${producto.nombre}" añadido al carrito con éxito!`);
    };

    return (
        <section className="route-page">
            <div className="text-center mb-4">
                <Text variant="p" className="page-eyebrow">
                    CATÁLOGO F4A
                </Text>
                <Text variant="h1" className="page-title display-5 fw-bold">
                    Ofertas y Promociones
                </Text>
                <Text className="page-description text-secondary mx-auto">
                    Aprovecha nuestros descuentos especiales en llaves digitales, software y suscripciones.
                </Text>
            </div>

            {loading ? (
                <div className="text-center my-4">
                    <Text variant="p">Cargando ofertas...</Text>
                </div>
            ) : ofertas.length === 0 ? (
                <div className="alert alert-info text-center" role="alert">
                    No hay ofertas disponibles en este momento. ¡Vuelve pronto!
                </div>
            ) : (
                <div className="row g-4">
                    {ofertas.map((item) => (
                        <div key={item.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
                            <ProductCard
                                producto={item}
                                isLoggedIn={isLoggedIn}
                                onAddToCart={handleAgregarAlCarrito}
                            />
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

export default OffersPage;
