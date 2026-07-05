import HospitalInfo from "../models/HospitalInfo.js";
import Doctor from "../models/Doctor.js";
import Department from "../models/Department.js";
import Appointment from "../models/Appointment.js";
import FAQ from "../models/FAQ.js";
import Announcement from "../models/Announcement.js";
import News from "../models/News.js";
import HealthTip from "../models/HealthTip.js";
import Testimonial from "../models/Testimonial.js";
import Feedback from "../models/Feedback.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    hospital,
    todaysDoctors,
    departments,
    todaysAppointments,
    announcements,
    news,
    healthTips,
    testimonials,
    recentFaqs,
    stats,
  ] = await Promise.all([
    HospitalInfo.findOne(),
    Doctor.find({ isActive: true }).sort({ name: 1 }).limit(8),
    Department.find({ isActive: true }).limit(12),
    Appointment.find({ date: { $gte: today, $lt: tomorrow }, status: { $in: ["approved", "pending"] } })
      .populate("doctor", "name specialty department")
      .limit(10),
    Announcement.find({ isActive: true }).sort({ createdAt: -1 }).limit(5),
    News.find({ isPublished: true }).sort({ publishedAt: -1 }).limit(5),
    HealthTip.find({ isActive: true }).limit(5),
    Testimonial.find({ isFeatured: true }).limit(6),
    FAQ.find({ isActive: true }).sort({ priority: -1 }).limit(8),
    Promise.all([
      Doctor.countDocuments({ isActive: true }),
      Department.countDocuments({ isActive: true }),
      Appointment.countDocuments({ date: { $gte: today, $lt: tomorrow } }),
      Feedback.countDocuments(),
    ]),
  ]);

  res.json({
    hospital,
    todaysDoctors,
    departments,
    todaysAppointments,
    announcements,
    news,
    healthTips,
    testimonials,
    recentFaqs,
    statistics: {
      doctors: stats[0],
      departments: stats[1],
      appointmentsToday: stats[2],
      feedbackCount: stats[3],
      beds: hospital?.statistics?.beds || 500,
      patientsServed: hospital?.statistics?.patientsServed || 50000,
    },
  });
});
