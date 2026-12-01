import { AppError } from "../../utils/errors.js";
import { sanitizeUser, userRepo } from "../auth/auth.service.js";
import { propertyRepo } from "../properties/property.service.js";
import { bookingRepo } from "../booking/booking.route.js";
import { complaintRepo } from "../complaints/complaint.repository.js";
import { reportRepo } from "../reports/report.service.js";
import { verificationRepo } from "../verification/verification.service.js";

const getDashboardStats = async () => {
  const [users, properties, bookings, complaints, reports, verifications] = await Promise.all([
    userRepo.count(),
    propertyRepo.count({ isDeleted: false }),
    bookingRepo.count(),
    complaintRepo.count({ isDeleted: false, status: "Open" }),
    reportRepo.count({ status: "open" }),
    verificationRepo.count({ status: "pending" }),
  ]);

  return {
    usersCount: users,
    propertiesCount: properties,
    bookingsCount: bookings,
    openComplaintsCount: complaints,
    openReportsCount: reports,
    pendingVerificationsCount: verifications,
  };
};

const listUsers = async () => {
  const users = await userRepo.find({}, { sort: { createdAt: -1 } });
  return { users: users.map(sanitizeUser) };
};

const setUserVerification = async (userId, verified = true) => {
  const updated = await userRepo.updateById(userId, { verified: Boolean(verified) });
  if (!updated) throw new AppError("User not found", 404, "USER_NOT_FOUND");
  return sanitizeUser(updated);
};

const listProperties = async () => {
  const properties = await propertyRepo.find({ isDeleted: false }, { sort: { createdAt: -1 } });
  return { properties };
};

const setPropertyVerification = async (propertyId, verified = true) => {
  const updated = await propertyRepo.updateById(propertyId, { verified: Boolean(verified) });
  if (!updated) throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
  return updated;
};

const listComplaints = async () => {
  const complaints = await complaintRepo.find({ isDeleted: false }, { sort: { createdAt: -1 } });
  return { complaints };
};

const listReports = async () => {
  const reports = await reportRepo.find({}, { sort: { createdAt: -1 } });
  return { reports };
};

const resolveReport = async (reportId, body) => {
  const updated = await reportRepo.updateById(reportId, {
    status: body.status || "resolved",
    resolutionNote: body.resolutionNote || "",
  });
  if (!updated) throw new AppError("Report not found", 404, "NOT_FOUND");
  return updated;
};

export default {
  getDashboardStats,
  listUsers,
  setUserVerification,
  listProperties,
  setPropertyVerification,
  listComplaints,
  listReports,
  resolveReport,
};
