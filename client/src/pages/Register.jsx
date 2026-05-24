import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthLayout, authField, authLabel } from '../components/auth/AuthLayout.jsx';

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await register(form.name, form.email, form.password);
      navigate('/', { replace: true });
    } catch (e2) {
      setError(e2.status === 409 ? 'Ese email ya está registrado.' : e2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Crea tu cuenta"
      subtitle="Únete y compra en Parche"
      footer={<>¿Ya tienes cuenta? <Link to="/login" className="text-gold-500 hover:underline">Inicia sesión</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className={authLabel}>Nombre</label>
          <input autoFocus required value={form.name} onChange={(e) => set('name', e.target.value)} className={authField} placeholder="Tu nombre" />
        </div>
        <div>
          <label className={authLabel}>Email</label>
          <input type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} className={authField} placeholder="tu@correo.com" />
        </div>
        <div>
          <label className={authLabel}>Contraseña</label>
          <input type="password" required value={form.password} onChange={(e) => set('password', e.target.value)} className={authField} placeholder="Mínimo 8 caracteres" />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={busy} className="btn-gold w-full">{busy ? 'Creando…' : 'Crear cuenta'}</button>
      </form>
    </AuthLayout>
  );
}
