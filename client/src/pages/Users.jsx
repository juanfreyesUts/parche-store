import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { usersApi } from '../api/client.js';
import { ROLE_OPTIONS, roleLabel } from '../utils/roles.js';

export function Users() {
  const { token, user: me, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [savingId, setSavingId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      setUsers(await usersApi.list(token));
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  async function changeRole(u, role) {
    if (role === u.role) return;
    setSavingId(u.id);
    setError(null);
    try {
      const updated = await usersApi.updateRole(token, u.id, role);
      setUsers((list) => list.map((x) => (x.id === u.id ? updated : x)));
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingId(null);
    }
  }

  const fmtDate = (s) => (s ? new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('es-CO') : '');

  return (
    <div className="min-h-screen">
      <header className="border-b border-bone-100/10 sticky top-0 bg-ink-950/90 backdrop-blur z-40">
        <div className="container-luxe flex h-16 items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl text-bone-50">Parche</span>
            <span className="text-gold-500 text-xs tracking-widest2 uppercase">Usuarios</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs text-bone-100/40">{me?.email}</span>
            <Link to="/" className="text-xs tracking-widest2 uppercase text-bone-100/60 hover:text-gold-500">Tienda</Link>
            <button onClick={logout} className="text-xs tracking-widest2 uppercase text-bone-100/60 hover:text-gold-500">Salir</button>
          </div>
        </div>
      </header>

      <main className="container-luxe py-10">
        <div className="mb-8">
          <h1 className="font-display text-3xl text-bone-50">Usuarios y permisos</h1>
          <p className="text-sm text-bone-100/50 mt-1">
            {users.length} usuarios · cambia el rol para otorgar o quitar permisos.
          </p>
        </div>

        <div className="mb-8 grid gap-3 sm:grid-cols-3 text-sm">
          <RoleCard title="Super administrador" desc="Gestiona productos y usuarios." />
          <RoleCard title="Administrador" desc="Gestiona productos y tallas. No ve usuarios." />
          <RoleCard title="Comprador" desc="Compra en la tienda." />
        </div>

        {loading && <p className="text-bone-100/50">Cargando…</p>}
        {error && <p className="text-red-400 mb-4">{error}</p>}

        {!loading && (
          <div className="overflow-x-auto border border-bone-100/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] tracking-widest2 uppercase text-bone-100/40 border-b border-bone-100/10">
                  <th className="p-3 font-normal">Usuario</th>
                  <th className="p-3 font-normal">Email</th>
                  <th className="p-3 font-normal">Registrado</th>
                  <th className="p-3 font-normal">Rol</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isMe = u.id === me?.id;
                  return (
                    <tr key={u.id} className="border-b border-bone-100/5">
                      <td className="p-3 text-bone-50">{u.name}{isMe && <span className="text-bone-100/40"> (tú)</span>}</td>
                      <td className="p-3 text-bone-100/70">{u.email}</td>
                      <td className="p-3 text-bone-100/50">{fmtDate(u.createdAt)}</td>
                      <td className="p-3">
                        {isMe ? (
                          <span className="text-gold-500 text-xs tracking-widest2 uppercase">{roleLabel(u.role)}</span>
                        ) : (
                          <select
                            value={u.role}
                            disabled={savingId === u.id}
                            onChange={(e) => changeRole(u, e.target.value)}
                            className="bg-transparent border border-bone-100/20 px-3 py-1.5 text-bone-50 focus:outline-none focus:border-gold-500 disabled:opacity-50"
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r.value} value={r.value} className="bg-ink-900">{r.label}</option>
                            ))}
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

function RoleCard({ title, desc }) {
  return (
    <div className="border border-bone-100/10 p-4">
      <p className="text-gold-500 text-[11px] tracking-widest2 uppercase">{title}</p>
      <p className="text-bone-100/60 mt-1">{desc}</p>
    </div>
  );
}
