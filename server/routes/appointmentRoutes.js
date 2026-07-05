import { Router } from "express";
import { protect } from "../middlewares/auth.js";
import { authorize } from "../middlewares/authorize.js";
import { PERMISSIONS } from "../config/roles.js";
import {
  listAppointments,
  getAppointment,
  createAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  rescheduleAppointment,
  getDoctorAvailability,
  getCalendar,
} from "../controllers/appointmentController.js";

const router = Router();
router.use(protect);
router.get("/", authorize(PERMISSIONS.APPOINTMENTS_READ), listAppointments);
router.get("/calendar", authorize(PERMISSIONS.APPOINTMENTS_READ), getCalendar);
router.get("/availability/:doctorId", authorize(PERMISSIONS.APPOINTMENTS_READ), getDoctorAvailability);
router.get("/:id", authorize(PERMISSIONS.APPOINTMENTS_READ), getAppointment);
router.post("/", authorize(PERMISSIONS.APPOINTMENTS_WRITE), createAppointment);
router.put("/:id/status", authorize(PERMISSIONS.APPOINTMENTS_MANAGE), updateAppointmentStatus);
router.put("/:id/cancel", authorize(PERMISSIONS.APPOINTMENTS_WRITE), cancelAppointment);
router.put("/:id/reschedule", authorize(PERMISSIONS.APPOINTMENTS_WRITE), rescheduleAppointment);
export default router;
