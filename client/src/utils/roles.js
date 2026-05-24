export const ROLE_LABELS = {
  super_admin: 'Super administrador',
  admin: 'Administrador',
  buyer: 'Comprador',
};

export const ROLE_OPTIONS = [
  { value: 'buyer', label: 'Comprador' },
  { value: 'admin', label: 'Administrador' },
  { value: 'super_admin', label: 'Super administrador' },
];

// Roles que pueden gestionar el catálogo.
const MANAGER_ROLES = ['super_admin', 'admin'];

export const isManager = (user) => !!user && MANAGER_ROLES.includes(user.role);
export const isSuperAdmin = (user) => user?.role === 'super_admin';
export const roleLabel = (role) => ROLE_LABELS[role] ?? role;
