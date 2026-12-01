import { AppError } from "../../utils/errors.js";
import { complaintRepo } from "./complaint.repository.js";
import { validateCreateComplaint } from "./complaint.validation.js";
import { propertyRepo } from "../properties/property.service.js";
import { notificationRepo } from "../notifications/notification.service.js";

const listComplaints = async (userId, role) => {
  const all = await complaintRepo.find({ isDeleted: false }, { sort: { createdAt: -1 } });
  const complaints =
    role === "admin" ? all : all.filter((c) => String(c.userId) === String(userId));
  return { complaints };
};

const getComplaintById = async (id, userId, role) => {
  const complaint = await complaintRepo.findById(id);
  if (!complaint || complaint.isDeleted) {
    throw new AppError("Complaint not found", 404, "COMPLAINT_NOT_FOUND");
  }
  if (role !== "admin" && String(complaint.userId) !== String(userId)) {
    throw new AppError("Access denied", 403, "FORBIDDEN");
  }
  return complaint;
};

const createComplaint = async (userId, body) => {
  const clean = validateCreateComplaint(body);
  let propertyTitle = clean.propertyTitle || "";
  if (clean.propertyId && !propertyTitle) {
    const prop = await propertyRepo.findById(clean.propertyId);
    propertyTitle = prop?.title || "";
  }

  const created = await complaintRepo.create({
    id: `CMP-${Date.now()}`,
    userId: String(userId),
    ...clean,
    propertyTitle,
    status: "Open",
    resolutionNote: "",
    isDeleted: false,
  });

  await notificationRepo.create({
    id: `notif-${Date.now()}`,
    userId: String(userId),
    category: "Listings",
    title: `Support ticket opened: ${created.title}`,
    body: `Priority ${created.priority} · Our operations team will respond shortly.`,
    timeAgo: "Just now",
    unread: true,
    targetScreen: "ListingDetail",
    targetParams: created.propertyId ? { propertyId: created.propertyId } : undefined,
  });

  return created;
};

const updateComplaintStatus = async (id, body, userId, role) => {
  const existing = await complaintRepo.findById(id);
  if (!existing || existing.isDeleted) {
    throw new AppError("Complaint not found", 404, "COMPLAINT_NOT_FOUND");
  }
  if (role !== "admin" && String(existing.userId) !== String(userId)) {
    throw new AppError("Access denied", 403, "FORBIDDEN");
  }
  const allowedStatuses = ["Open", "In Progress", "Resolved", "Closed"];
  if (body.status && !allowedStatuses.includes(body.status)) {
    throw new AppError("Invalid complaint status", 400, "VALIDATION_ERROR");
  }

  return complaintRepo.updateById(existing.id, {
    ...(body.status ? { status: body.status } : {}),
    ...(body.resolutionNote !== undefined ? { resolutionNote: body.resolutionNote } : {}),
  });
};

const deleteComplaint = async (id, userId, role) => {
  const existing = await complaintRepo.findById(id);
  if (!existing || existing.isDeleted) {
    throw new AppError("Complaint not found", 404, "COMPLAINT_NOT_FOUND");
  }
  if (role !== "admin" && String(existing.userId) !== String(userId)) {
    throw new AppError("Access denied", 403, "FORBIDDEN");
  }
  return complaintRepo.updateById(existing.id, { isDeleted: true });
};

export default {
  listComplaints,
  getComplaintById,
  createComplaint,
  updateComplaintStatus,
  deleteComplaint,
};
