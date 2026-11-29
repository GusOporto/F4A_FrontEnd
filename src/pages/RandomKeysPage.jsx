import Text from '../components/atoms/Text';
import { productoService } from '../data/dbService';
import ProductCard from '../components/organisms/ProductCard';
import { cartService } from '../services/cartService';

function RandomKeysPage({ isLoggedIn }) {
    const randomKeys = productoService.getAllWithCategory().filter(
        (producto) => producto.categoriaId === 4
    );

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
                    Llaves Aleatorias (Random Keys)
                </Text>
                <Text className="page-description text-secondary mx-auto">
                    Pon a prueba tu suerte y consigue llaves digitales sorpresa al mejor precio.
                </Text>
            </div>

            {randomKeys.length === 0 ? (
                <div className="alert alert-info text-center" role="alert">
                    No hay llaves aleatorias disponibles en este momento.
                </div>
            ) : (
                <div className="row g-4">
                    {randomKeys.map((item) => (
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

export default RandomKeysPage;
