import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProductCard from '../../../components/organisms/ProductCard';

describe('ProductCard organism: tarjeta clickeable', () => {
  const producto = {
    id: 101,
    nombre: 'Minecraft',
    imagen: 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=',
    categoria: 'Videojuegos',
    precio: 13450,
    stock: 4,
  };

  const renderWithRoutes = (props = {}) => render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<ProductCard producto={producto} {...props} />} />
        <Route path="/producto/:id" element={<div>Detalle del producto</div>} />
        <Route path="/registro" element={<div>Registro</div>} />
      </Routes>
    </MemoryRouter>
  );

  it('abre el detalle al hacer clic en cualquier zona no interactiva de la tarjeta', () => {
    renderWithRoutes({ isLoggedIn: false });

    fireEvent.click(screen.getByText('Videojuegos'));

    expect(screen.getByText('Detalle del producto')).toBeTruthy();
  });

  it('no abre el detalle al agregar al carrito', () => {
    const onAddToCart = jasmine.createSpy('onAddToCart');
    renderWithRoutes({ isLoggedIn: true, onAddToCart });

    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));

    expect(onAddToCart).toHaveBeenCalledWith(producto);
    expect(screen.queryByText('Detalle del producto')).toBeNull();
  });

  it('no abre el detalle al pulsar Crear cuenta', () => {
    renderWithRoutes({ isLoggedIn: false });

    fireEvent.click(screen.getByRole('link', { name: 'Crear cuenta' }));

    expect(screen.getByText('Registro')).toBeTruthy();
    expect(screen.queryByText('Detalle del producto')).toBeNull();
  });
});
