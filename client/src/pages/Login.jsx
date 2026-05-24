import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthLayout, authField, authLabel } from '../components/auth/AuthLayout.jsx';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      // Misma interfaz para ambos roles: todos vuelven a la tienda.
      // El super admin verá ahí mismo los controles de gestión.
      navigate(location.state?.from || '/', { replace: true });
    } catch (e2) {
      setError(e2.status === 401 ? 'Email o contraseña incorrectos.' : e2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Inicia sesión"
      subtitle="Accede a tu cuenta de Parche"
      footer={<>¿No tienes cuenta? <Link to="/registro" className="text-gold-500 hover:underline">Crear cuenta</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className={authLabel}>Email</label>
          <input type="email" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} className={authField} placeholder="tu@correo.com" />
        </div>
        <div>
          <label className={authLabel}>Contraseña</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={authField} placeholder="••••••••" />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={busy} className="btn-gold w-full">{busy ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </AuthLayout>
  );
}
