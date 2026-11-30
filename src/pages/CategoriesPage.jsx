import { useState, useEffect } from 'react';
import Enlaces from '../components/atoms/Enlaces';
import Text from '../components/atoms/Text';
import { categoriaService } from '../data/dbService';

function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    categoriaService.getAll()
      .then((data) => {
        if (isMounted) {
          setCategories(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  return (
    <section className="route-page">
      <div className="text-center mb-4">
        <Text variant="p" className="page-eyebrow">CATÁLOGO F4A</Text>
        <Text variant="h1" className="page-title display-5 fw-bold">Categorías</Text>
      </div>
      {loading ? (
        <div className="text-center my-5">
          <Text variant="p">Cargando categorías...</Text>
        </div>
      ) : (
        <>
          <div className="category-grid">
            {categories.map((category) => (
              <Enlaces className={`category-card category-card-${category.id}`} href={`/categorias/${category.id}`} key={category.id}>
                <Text variant="h2" className="category-title">{category.nombre}</Text>
                {category.descripcion && <Text className="category-description">{category.descripcion}</Text>}
                <Text className="category-action">Ver categoría →</Text>
              </Enlaces>
            ))}
          </div>
          {categories.length === 0 && (
            <p className="route-empty-state">Todavía no hay categorías disponibles.</p>
          )}
        </>
      )}
    </section>
  );
}

export default CategoriesPage;
