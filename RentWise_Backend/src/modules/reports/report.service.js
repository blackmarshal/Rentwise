import Report from "./report.model.js";
import { createRepository } from "../../database/repository.js";
import { AppError } from "../../utils/errors.js";
import { propertyRepo } from "../properties/property.service.js";
import { tenantRepo } from "../tenants/tenant.route.js";
import { bookingRepo } from "../booking/booking.route.js";

export const reportRepo = createRepository(Report, "reports");

const createReport = async (userId, body) => {
  const { targetType, targetId, reason, details = "" } = body;
  if (!["property", "chat", "user", "review", "tenant"].includes(targetType)) {
    throw new AppError("Invalid report targetType", 400, "VALIDATION_ERROR");
  }
  if (!targetId || !reason || !String(reason).trim()) {
    throw new AppError("targetId and reason are required", 400, "VALIDATION_ERROR");
  }

  return reportRepo.create({
    id: `REP-${Date.now()}`,
    reporterId: String(userId),
    targetType,
    targetId: String(targetId),
    reason: String(reason).trim(),
    details: String(details).trim(),
    status: "open",
  });
};

const listMyReports = async (userId) => {
  const reports = await reportRepo.find(
    { reporterId: String(userId) },
    { sort: { createdAt: -1 } }
  );
  return { reports };
};

const getFinancialSummaryReport = async () => {
  const properties = await propertyRepo.find({ isDeleted: false });
  const tenants = await tenantRepo.find({});
  const bookings = await bookingRepo.find({});

  const activeTenants = tenants.filter((t) => t.isActive);
  const monthlyRecurringRent = activeTenants.reduce(
    (sum, t) => sum + Number(t.monthlyRent || 0),
    0
  );
  const collectedBookingTotal = bookings
    .filter((b) => b.paymentStatus === "paid")
    .reduce((sum, b) => sum + Number(b.totalPaid || 0), 0);

  return {
    generatedAt: new Date().toISOString(),
    portfolioCount: properties.length,
    totalRooms: properties.reduce((s, p) => s + Number(p.totalRooms || 0), 0),
    roomsAvailable: properties.reduce((s, p) => s + Number(p.roomsAvailable || 0), 0),
    activeTenantsCount: activeTenants.length,
    monthlyRecurringRent,
    collectedBookingTotal,
  };
};

export default {
  createReport,
  listMyReports,
  getFinancialSummaryReport,
};
