import axios from "axios";
import type { ChatMessage, Paginated, User } from "../types";

export const api = axios.create({ baseURL: "/api" });

let unauthorizedCallback: (() => void) | null = null;

export function onUnauthorized(cb: () => void) {
  unauthorizedCallback = cb;
}

export function getApiErrorMessage(err: unknown): string {
  const ax = err as { response?: { data?: { message?: string; answer?: string } } };
  return ax.response?.data?.answer || ax.response?.data?.message || "Request failed. Please try again.";
}

export function isAuthError(err: unknown): boolean {
  const ax = err as { response?: { status?: number } };
  return ax.response?.status === 401;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      unauthorizedCallback?.();
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (data: { name: string; email: string; password: string; phone?: string }) =>
    api.post("/auth/register", data).then((r) => r.data),
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data).then((r) => r.data),
  forgotPassword: (email: string) =>
    api.post("/auth/forgot-password", { email }).then((r) => r.data),
  refresh: () => api.post("/auth/refresh").then((r) => r.data),
};

export const profileApi = {
  get: () => api.get("/profile").then((r) => r.data),
  update: (data: { name?: string; phone?: string }) => api.put("/profile", data).then((r) => r.data),
  updateTheme: (theme: "light" | "dark") => api.put("/profile/theme", { theme }).then((r) => r.data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put("/profile/password", data).then((r) => r.data),
};

export const dashboardApi = {
  get: () => api.get("/dashboard").then((r) => r.data),
};

export const hospitalApi = {
  get: () => api.get("/hospital").then((r) => r.data),
  update: (data: Record<string, unknown>) => api.put("/hospital", data).then((r) => r.data),
};

export const chatApi = {
  send: (message: string) => api.post("/chat", { message }).then((r) => r.data),
  history: () => api.get("/chat/history").then((r) => r.data),
  feedback: (messageIndex: number, rating: "up" | "down", comment?: string) =>
    api.post("/chat/feedback", { messageIndex, rating, comment }).then((r) => r.data),
  stream: async (
    message: string,
    onChunk: (chunk: string, done: boolean, extra?: { sources?: string[]; followUpQuestions?: string[] }) => void
  ) => {
    const token = localStorage.getItem("token");
    const res = await fetch("/api/chat/stream", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ message }),
    });
    if (!res.ok) throw new Error(`Stream failed: ${res.status}`);
    const reader = res.body?.getReader();
    if (!reader) throw new Error("No stream body");
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        try {
          const data = JSON.parse(line.slice(6));
          if (data.error) throw new Error(data.error);
          if (data.done) onChunk("", true, { sources: data.sources, followUpQuestions: data.followUpQuestions });
          else if (data.chunk) onChunk(data.chunk, false);
        } catch (e) {
          if (e instanceof SyntaxError) continue;
          throw e;
        }
      }
    }
  },
};

export const doctorsApi = {
  list: (params?: Record<string, string>) => api.get("/doctors", { params }).then((r) => r.data),
  get: (id: string) => api.get(`/doctors/${id}`).then((r) => r.data),
  create: (data: Record<string, unknown>) => api.post("/doctors", data).then((r) => r.data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/doctors/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/doctors/${id}`).then((r) => r.data),
  export: () => api.get("/doctors/export").then((r) => r.data),
};

export const departmentsApi = {
  list: (params?: Record<string, string>) => api.get("/departments", { params }).then((r) => r.data),
  get: (id: string) => api.get(`/departments/${id}`).then((r) => r.data),
  create: (data: Record<string, unknown>) => api.post("/departments", data).then((r) => r.data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/departments/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/departments/${id}`).then((r) => r.data),
};

export const appointmentsApi = {
  list: (params?: Record<string, string>) => api.get("/appointments", { params }).then((r) => r.data),
  create: (data: Record<string, unknown>) => api.post("/appointments", data).then((r) => r.data),
  updateStatus: (id: string, data: { status: string; notes?: string }) =>
    api.put(`/appointments/${id}/status`, data).then((r) => r.data),
  cancel: (id: string) => api.put(`/appointments/${id}/cancel`).then((r) => r.data),
  reschedule: (id: string, data: { date: string; slotTime: string }) =>
    api.put(`/appointments/${id}/reschedule`, data).then((r) => r.data),
  availability: (doctorId: string, date?: string) =>
    api.get(`/appointments/availability/${doctorId}`, { params: { date } }).then((r) => r.data),
  calendar: (params?: Record<string, string>) => api.get("/appointments/calendar", { params }).then((r) => r.data),
};

export const patientsApi = {
  list: (params?: Record<string, string>) => api.get("/patients", { params }).then((r) => r.data),
  get: (id: string) => api.get(`/patients/${id}`).then((r) => r.data),
  create: (data: Record<string, unknown>) => api.post("/patients", data).then((r) => r.data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/patients/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/patients/${id}`).then((r) => r.data),
  uploadReport: (id: string, data: { title: string; fileUrl: string }) =>
    api.post(`/patients/${id}/reports`, data).then((r) => r.data),
};

export const labApi = {
  tests: (params?: Record<string, string>) => api.get("/lab/tests", { params }).then((r) => r.data),
  orders: (params?: Record<string, string>) => api.get("/lab/orders", { params }).then((r) => r.data),
  book: (data: { patientId: string; testIds: string[] }) => api.post("/lab/book", data).then((r) => r.data),
  createTest: (data: Record<string, unknown>) => api.post("/lab/tests", data).then((r) => r.data),
  updateOrder: (id: string, data: Record<string, unknown>) => api.put(`/lab/orders/${id}`, data).then((r) => r.data),
};

export const pharmacyApi = {
  list: (params?: Record<string, string>) => api.get("/pharmacy", { params }).then((r) => r.data),
  check: (name: string) => api.get("/pharmacy/availability", { params: { name } }).then((r) => r.data),
  create: (data: Record<string, unknown>) => api.post("/pharmacy", data).then((r) => r.data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/pharmacy/${id}`, data).then((r) => r.data),
};

export const bloodBankApi = {
  stock: () => api.get("/blood-bank").then((r) => r.data),
  donationInfo: () => api.get("/blood-bank/donation-info").then((r) => r.data),
  request: (data: Record<string, unknown>) => api.post("/blood-bank/requests", data).then((r) => r.data),
  requests: () => api.get("/blood-bank/requests").then((r) => r.data),
};

export const insuranceApi = {
  list: (params?: Record<string, string>) => api.get("/insurance", { params }).then((r) => r.data),
  get: (id: string) => api.get(`/insurance/${id}`).then((r) => r.data),
};

export const emergencyApi = {
  list: () => api.get("/emergency").then((r) => r.data),
};

export const feedbackApi = {
  submit: (data: Record<string, unknown>) => api.post("/feedback", data).then((r) => r.data),
  list: (params?: Record<string, string>) => api.get("/feedback", { params }).then((r) => r.data),
};

export const faqApi = {
  list: (params?: Record<string, string>) => api.get("/faqs", { params }).then((r) => r.data),
  create: (data: Record<string, unknown>) => api.post("/faqs", data).then((r) => r.data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/faqs/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/faqs/${id}`).then((r) => r.data),
};

export const searchApi = {
  global: (q: string) => api.get("/search", { params: { q } }).then((r) => r.data),
};

export const adminApi = {
  stats: () => api.get("/admin/stats").then((r) => r.data),
  users: (params?: Record<string, string>) => api.get("/admin/users", { params }).then((r) => r.data),
  updateUserRole: (id: string, role: string) => api.put(`/admin/users/${id}/role`, { role }).then((r) => r.data),
};

export const notificationsApi = {
  list: () => api.get("/notifications").then((r) => r.data),
  markRead: (id: string) => api.put(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.put("/notifications/read-all").then((r) => r.data),
};

export const reportsApi = {
  generate: (params: Record<string, string>) => api.get("/reports", { params }).then((r) => r.data),
};

export type { ChatMessage, Paginated, User };
