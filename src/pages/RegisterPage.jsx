import { useState } from 'react';
import Text from '../components/atoms/Text';
import { registrar, guardarSesion } from '../services/authService';

function RegisterPage() {
  const [formData, setFormData] = useState({
    nombre: '',
    apellidos: '',
    correo: '',
    password: '',
    confirmPassword: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // 1. Limpieza de espacios en blanco en los campos
    const nombreLimpio = formData.nombre.trim();
    const apellidosLimpios = formData.apellidos.trim();
    const correoLimpio = formData.correo.trim().toLowerCase();

    // Expresiones regulares de validación
    const regexTexto = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,}$/;
    const regexCorreo = /^[a-zA-Z0-9]+([._%+-][a-zA-Z0-9]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;

    // --- VALIDACIONES POR CAMPO ---
    if (!regexTexto.test(nombreLimpio)) {
      setError('El nombre debe tener al menos 2 caracteres y contener solo letras.');
      return;
    }

    if (!regexTexto.test(apellidosLimpios)) {
      setError('El apellido debe tener al menos 2 caracteres y contener solo letras.');
      return;
    }

    if (!regexCorreo.test(correoLimpio)) {
      setError('Por favor, ingresa un correo electrónico válido (ej. usuario@dominio.com).');
      return;
    }

    if (formData.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await registrar({
        nombre: nombreLimpio,
        apellidos: apellidosLimpios,
        correo: correoLimpio,
        password: formData.password,
      });

      guardarSesion(respuesta);
      setSuccess('¡Cuenta creada! Entrando a tu cuenta...');

      setTimeout(() => {
        window.location.href = '/';
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="route-page container my-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">

          <div className="text-center mb-4">
            <Text variant="p" className="page-eyebrow">ÚNETE A F4A</Text>
            <Text variant="h1" className="page-title">Crear cuenta</Text>
            <Text className="page-description">
              Regístrate para acceder al catálogo completo, realizar compras y gestionar tus llaves digitales.
            </Text>
          </div>

          {error && (
            <div className="alert alert-danger text-center p-2 mb-3" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success text-center p-2 mb-3" role="alert">
              {success}
            </div>
          )}

          <div className="card-custom-dark">
            <form onSubmit={handleSubmit}>

              <h5 className="mb-3 fw-bold">Información Personal</h5>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-bold">Nombre</label>
                  <input
                    type="text"
                    name="nombre"
                    className="form-control"
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-bold">Apellidos</label>
                  <input
                    type="text"
                    name="apellidos"
                    className="form-control"
                    value={formData.apellidos}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Correo Electrónico</label>
                <input
                  type="email"
                  name="correo"
                  className="form-control"
                  value={formData.correo}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-bold">Contraseña</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label small fw-bold">Confirmar Contraseña</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-control"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-auth-submit" disabled={enviando}>
                {enviando ? 'Creando cuenta...' : 'Registrarse en F4A'}
              </button>

            </form>
          </div>

        </div>
      </div>
    </section>
  );
}

export default RegisterPage;
