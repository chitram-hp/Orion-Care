/** Role-based landing route after login */
export function getDashboardRoute(role: string): string {
  switch (role) {
    case "administrator":
    case "admin":
      return "/admin";
    case "doctor":
      return "/appointments";
    case "receptionist":
      return "/appointments";
    case "laboratory_staff":
      return "/laboratory";
    case "pharmacist":
      return "/pharmacy";
    case "nurse":
      return "/patients";
    case "patient":
    default:
      return "/dashboard";
  }
}

export const DEMO_ACCOUNTS = [
  {
    label: "Admin",
    email: "admin@orioncare.com",
    password: "Admin@123",
    role: "administrator",
    redirect: "/admin",
    color: "from-red-500 to-rose-600",
  },
  {
    label: "Doctor",
    email: "doctor@orioncare.com",
    password: "Doctor@123",
    role: "doctor",
    redirect: "/appointments",
    color: "from-indigo-500 to-violet-600",
  },
  {
    label: "Receptionist",
    email: "reception@orioncare.com",
    password: "Reception@123",
    role: "receptionist",
    redirect: "/appointments",
    color: "from-amber-500 to-orange-500",
  },
  {
    label: "Lab Tech",
    email: "lab@orioncare.com",
    password: "Lab@123",
    role: "laboratory_staff",
    redirect: "/laboratory",
    color: "from-emerald-500 to-teal-500",
  },
  {
    label: "Pharmacist",
    email: "pharmacy@orioncare.com",
    password: "Pharmacy@123",
    role: "pharmacist",
    redirect: "/pharmacy",
    color: "from-pink-500 to-rose-500",
  },
  {
    label: "Patient",
    email: "patient@orioncare.com",
    password: "Patient@123",
    role: "patient",
    redirect: "/dashboard",
    color: "from-sky-500 to-blue-500",
  },
] as const;
