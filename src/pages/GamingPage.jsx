import Text from '../components/atoms/Text';
import { productoService } from '../data/dbService';
import ProductCard from '../components/organisms/ProductCard';
import { cartService } from '../services/cartService';

function GamingPage({ isLoggedIn }) {
  const juegos = productoService.getAllWithCategory().filter(
    (producto) => producto.categoriaId === 1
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
          Videojuegos
        </Text>
        <Text className="page-description text-secondary mx-auto">
          Explora nuestra selección de llaves digitales y títulos disponibles.
        </Text>
      </div>

      {juegos.length === 0 ? (
        <div className="alert alert-info text-center" role="alert">
          No hay videojuegos disponibles en este momento.
        </div>
      ) : (
        <div className="row g-4">
          {juegos.map((juego) => (
            <div key={juego.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
              <ProductCard
                producto={juego}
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

export default GamingPage;
