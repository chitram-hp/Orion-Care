export const ROLES = {
  GUEST: "guest",
  PATIENT: "patient",
  RECEPTIONIST: "receptionist",
  DOCTOR: "doctor",
  NURSE: "nurse",
  LABORATORY_STAFF: "laboratory_staff",
  PHARMACIST: "pharmacist",
  ADMINISTRATOR: "administrator",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const STAFF_ROLES: Role[] = [
  ROLES.RECEPTIONIST,
  ROLES.DOCTOR,
  ROLES.NURSE,
  ROLES.LABORATORY_STAFF,
  ROLES.PHARMACIST,
  ROLES.ADMINISTRATOR,
];

export interface Paginated<T> {
  data: T[];
  pagination: { total: number; page: number; limit: number; pages: number };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  theme: "light" | "dark";
  phone?: string;
  department?: string;
  profilePhoto?: string;
  emailVerified?: boolean;
  isActive?: boolean;
  permissions?: string[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  followUpQuestions?: string[];
  createdAt?: string;
  feedback?: { rating: "up" | "down"; comment?: string; at?: string };
}
