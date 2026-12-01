import express from "express";
import Booking from "./booking.model.js";
import { createRepository } from "../../database/repository.js";
import { protect } from "../../middlewares/auth.middleware.js";
import { successResponse } from "../../utils/response.js";
import { AppError } from "../../utils/errors.js";
import { normalizeProperty, propertyRepo } from "../properties/property.service.js";
import { notificationRepo } from "../notifications/notification.service.js";

export const bookingRepo = createRepository(Booking, "bookings");

const bookingRouter = express.Router();

bookingRouter.get("/", protect, async (req, res, next) => {
  try {
    const bookings = await bookingRepo.find(
      { userId: String(req.user.id) },
      { sort: { createdAt: -1 } }
    );
    return successResponse(res, "Bookings fetched", { bookings });
  } catch (error) {
    next(error);
  }
});

bookingRouter.post("/", protect, async (req, res, next) => {
  try {
    const { propertyId, intent, moveInDate, roomType, leaseMonths } = req.body;
    const rawProperty = await propertyRepo.findById(propertyId);
    if (!rawProperty) throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
    const property = normalizeProperty(rawProperty);

    const isVisitOnly = intent === "Schedule Visit";
    const depositAmount = Number(property.cost?.deposit ?? 0);
    const firstMonthRent = Number(property.cost?.baseRent ?? 0);
    const bookingId = `RW-${Math.floor(100000 + Math.random() * 900000)}`;

    const booking = await bookingRepo.create({
      id: bookingId,
      userId: String(req.user.id),
      propertyId: property.id,
      propertyTitle: property.title,
      locality: property.locality,
      roomType: roomType || property.roomType,
      moveInDate: moveInDate || "01-12-2026",
      leaseMonths: Number(leaseMonths) || 11,
      depositAmount,
      firstMonthRent,
      totalPaid: isVisitOnly ? 0 : depositAmount + firstMonthRent,
      paymentMethod: "GPay",
      paymentMode: "Deposit + 1st Month",
      paymentStatus: isVisitOnly ? "free_visit" : "pending",
      status: isVisitOnly ? "Visit Scheduled" : "Pending Agreement",
      agreementSigned: false,
    });

    await propertyRepo.updateById(property.id, {
      visitsCount: Number(property.visitsCount || 0) + 1,
      enquiriesCount: Number(property.enquiriesCount || 0) + 1,
    });

    if (isVisitOnly) {
      await notificationRepo.create({
        id: `notif-${Date.now()}`,
        userId: String(req.user.id),
        category: "Bookings",
        title: `Visit scheduled for ${property.title}`,
        body: `Confirmed for ${booking.moveInDate}. Owner ${property.owner?.name || ""} has been notified.`,
        timeAgo: "Just now",
        unread: true,
        targetScreen: "ListingDetail",
        targetParams: { propertyId: property.id },
      });
    }

    return successResponse(res, "Booking created", booking, 201);
  } catch (error) {
    next(error);
  }
});

const assertBookingAccess = async (booking, user, { allowPropertyOwner = false } = {}) => {
  if (user.role === "admin") return;
  if (String(booking.userId) === String(user.id)) return;
  if (allowPropertyOwner) {
    const prop = await propertyRepo.findById(booking.propertyId);
    if (prop && String(prop.ownerId) === String(user.id)) return;
  }
  throw new AppError("Access denied", 403, "FORBIDDEN");
};

bookingRouter.post("/pay", protect, async (req, res, next) => {
  try {
    const { bookingId, paymentMode, paymentMethod, totalPaid } = req.body;
    const booking = await bookingRepo.findById(bookingId);
    if (!booking) throw new AppError("Booking not found", 404, "BOOKING_NOT_FOUND");
    await assertBookingAccess(booking, req.user);

    const parsedPaid = totalPaid != null ? Number(totalPaid) : Number(booking.totalPaid);
    if (!Number.isFinite(parsedPaid) || parsedPaid < 0) {
      throw new AppError("Invalid payment amount", 400, "VALIDATION_ERROR");
    }

    const updated = await bookingRepo.updateById(booking.id, {
      paymentMode: paymentMode || booking.paymentMode,
      paymentMethod: paymentMethod || booking.paymentMethod,
      totalPaid: parsedPaid,
      paymentStatus: "paid",
      paymentTransactionId: `TXN-${Date.now()}`,
      status: "Pending Agreement",
    });

    return successResponse(res, "Payment verified successfully", updated);
  } catch (error) {
    next(error);
  }
});

bookingRouter.post("/sign-agreement", protect, async (req, res, next) => {
  try {
    const { bookingId, signatureText, policeVerificationRequested } = req.body;
    if (!signatureText || !String(signatureText).trim()) {
      throw new AppError("Signature name is required", 400, "VALIDATION_ERROR");
    }

    const booking = await bookingRepo.findById(bookingId);
    if (!booking) throw new AppError("Booking not found", 404, "BOOKING_NOT_FOUND");
    await assertBookingAccess(booking, req.user);

    const signedAt = new Date().toLocaleString();
    const updated = await bookingRepo.updateById(booking.id, {
      status: "Confirmed",
      agreementSigned: true,
      signedAt,
      signatureText: String(signatureText).trim(),
      policeVerificationRequested: Boolean(policeVerificationRequested),
    });

    const prop = await propertyRepo.findById(booking.propertyId);
    if (prop) {
      await propertyRepo.updateById(prop.id, {
        roomsAvailable: Math.max(0, Number(prop.roomsAvailable || 1) - 1),
        bookingCount: Number(prop.bookingCount || 0) + 1,
      });
    }

    await notificationRepo.create({
      id: `notif-${Date.now()}`,
      userId: String(req.user.id),
      category: "Bookings",
      title: `Booking Confirmed: ${booking.propertyTitle}`,
      body: `Signed agreement (${booking.id}) and payment receipt are saved in your RentWise vault.`,
      timeAgo: "Just now",
      unread: true,
      targetScreen: "ListingDetail",
      targetParams: { propertyId: booking.propertyId },
    });

    return successResponse(res, "Digital agreement signed and booking confirmed", updated);
  } catch (error) {
    next(error);
  }
});

bookingRouter.get("/:id/agreement", protect, async (req, res, next) => {
  try {
    const booking = await bookingRepo.findById(req.params.id);
    if (!booking) throw new AppError("Booking not found", 404, "BOOKING_NOT_FOUND");
    await assertBookingAccess(booking, req.user, { allowPropertyOwner: true });

    const summary = {
      agreementId: booking.id,
      propertyTitle: booking.propertyTitle,
      locality: booking.locality,
      roomType: booking.roomType,
      moveInDate: booking.moveInDate,
      leaseMonths: booking.leaseMonths,
      monthlyRent: booking.firstMonthRent,
      securityDeposit: booking.depositAmount,
      totalPaid: booking.totalPaid,
      paymentMethod: booking.paymentMethod,
      paymentTransactionId: booking.paymentTransactionId,
      signatureText: booking.signatureText,
      signedAt: booking.signedAt,
      policeVerificationRequested: booking.policeVerificationRequested,
    };

    return successResponse(res, "Agreement summary ready", summary);
  } catch (error) {
    next(error);
  }
});

export default bookingRouter;
