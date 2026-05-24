// Roles del sistema, de mayor a menor privilegio.
export const ROLES = ['super_admin', 'admin', 'buyer'];

// Roles que pueden gestionar el catálogo (productos, tallas, imágenes).
export const MANAGER_ROLES = ['super_admin', 'admin'];

export const isValidRole = (role) => ROLES.includes(role);
