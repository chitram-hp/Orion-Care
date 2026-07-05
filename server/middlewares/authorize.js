import { hasPermission, normalizeRole, PERMISSIONS } from "../config/roles.js";

export function authorize(...requiredPermissions) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }
    const role = normalizeRole(req.user.role);
    const allowed = requiredPermissions.every((p) => hasPermission(role, p));
    if (!allowed) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
}

export const adminOnly = authorize(PERMISSIONS.ADMIN_WRITE);
export const staffOnly = authorize(
  PERMISSIONS.APPOINTMENTS_MANAGE,
  PERMISSIONS.PATIENTS_READ,
  PERMISSIONS.ADMIN_READ
);
