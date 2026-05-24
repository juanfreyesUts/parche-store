import { Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home.jsx';
import { Login } from './pages/Login.jsx';
import { Register } from './pages/Register.jsx';
import { Admin } from './pages/Admin.jsx';
import { Users } from './pages/Users.jsx';
import { RequireRole } from './components/auth/RequireRole.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />
      <Route
        path="/usuarios"
        element={
          <RequireRole role="super_admin">
            <Users />
          </RequireRole>
        }
      />
      <Route
        path="/admin"
        element={
          <RequireRole role={['super_admin', 'admin']}>
            <Admin />
          </RequireRole>
        }
      />
    </Routes>
  );
}
