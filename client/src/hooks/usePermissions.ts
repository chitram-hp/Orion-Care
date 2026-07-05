import { useAuth } from "../context/AuthContext";
import { ROLES } from "../types";

const ADMIN_PERMS = ["admin:write", "admin:read"];
const STAFF_PERMS = ["appointments:manage", "patients:write", "lab:manage", "pharmacy:write"];

export function usePermissions() {
  const { user } = useAuth();
  const role = user?.role === "admin" ? ROLES.ADMINISTRATOR : user?.role || ROLES.GUEST;

  return {
    role,
    isAdmin: role === ROLES.ADMINISTRATOR,
    isStaff: [ROLES.RECEPTIONIST, ROLES.NURSE, ROLES.DOCTOR, ROLES.LABORATORY_STAFF, ROLES.PHARMACIST, ROLES.ADMINISTRATOR].includes(role as any),
    canManageDoctors: role === ROLES.ADMINISTRATOR,
    canManageAppointments: [ROLES.RECEPTIONIST, ROLES.DOCTOR, ROLES.ADMINISTRATOR].includes(role as any),
    canManagePatients: [ROLES.RECEPTIONIST, ROLES.NURSE, ROLES.ADMINISTRATOR].includes(role as any),
    canManageLab: [ROLES.LABORATORY_STAFF, ROLES.ADMINISTRATOR].includes(role as any),
    canManagePharmacy: [ROLES.PHARMACIST, ROLES.ADMINISTRATOR].includes(role as any),
    isLoggedIn: !!user,
  };
}
