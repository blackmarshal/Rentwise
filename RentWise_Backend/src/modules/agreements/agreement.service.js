import Agreement from "./agreement.model.js";
import { createRepository } from "../../database/repository.js";
import { AppError } from "../../utils/errors.js";
import { bookingRepo } from "../booking/booking.route.js";
import { propertyRepo } from "../properties/property.service.js";
import { userRepo } from "../auth/auth.service.js";
import { notificationRepo } from "../notifications/notification.service.js";
import { generateAgreementDocument } from "./agreement.pdf.js";

export const agreementRepo = createRepository(Agreement, "agreements");

const listMyAgreements = async (userId) => {
  const agreements = await agreementRepo.find(
    { userId: String(userId) },
    { sort: { createdAt: -1 } }
  );
  return { agreements };
};

const assertAgreementAccess = async (agreement, actor) => {
  if (!actor) return;
  if (actor.role === "admin") return;
  if (String(agreement.userId) === String(actor.id)) return;
  if (agreement.propertyId) {
    const prop = await propertyRepo.findById(agreement.propertyId);
    if (prop && String(prop.ownerId) === String(actor.id)) return;
  }
  throw new AppError("Access denied", 403, "FORBIDDEN");
};

const getAgreementById = async (idOrBookingId, actor) => {
  let agreement = await agreementRepo.findById(idOrBookingId);
  if (!agreement) {
    agreement = await agreementRepo.findOne({ bookingId: String(idOrBookingId) });
  }
  if (!agreement) {
    const booking = await bookingRepo.findById(idOrBookingId);
    if (!booking) {
      throw new AppError("Agreement not found", 404, "AGREEMENT_NOT_FOUND");
    }
    const property = await propertyRepo.findById(booking.propertyId);
    const user = await userRepo.findById(booking.userId);
    agreement = {
      id: `AGR-${booking.id}`,
      bookingId: booking.id,
      userId: booking.userId,
      propertyId: booking.propertyId,
      propertyTitle: booking.propertyTitle,
      locality: booking.locality,
      roomType: booking.roomType,
      tenantName: user?.name || "RentWise Tenant",
      ownerName: property?.owner?.name || "Property Owner",
      moveInDate: booking.moveInDate,
      leaseMonths: booking.leaseMonths,
      monthlyRent: booking.firstMonthRent,
      securityDeposit: booking.depositAmount,
      signatureText: booking.signatureText || "",
      signedAt: booking.signedAt || "",
      policeVerificationRequested: Boolean(booking.policeVerificationRequested),
      status: booking.agreementSigned ? "signed" : "draft",
    };
  }
  await assertAgreementAccess(agreement, actor);
  return agreement;
};

const signAgreement = async (userId, body, ipAddress = "127.0.0.1", actor = null) => {
  const { bookingId, signatureText, policeVerificationRequested } = body;
  if (!bookingId) throw new AppError("bookingId is required", 400, "VALIDATION_ERROR");
  if (!signatureText || !String(signatureText).trim()) {
    throw new AppError("Signature name is required", 400, "VALIDATION_ERROR");
  }

  const booking = await bookingRepo.findById(bookingId);
  if (!booking) throw new AppError("Booking not found", 404, "BOOKING_NOT_FOUND");
  if (
    actor?.role !== "admin" &&
    String(booking.userId) !== String(userId)
  ) {
    throw new AppError("Access denied", 403, "FORBIDDEN");
  }

  const property = await propertyRepo.findById(booking.propertyId);
  const user = await userRepo.findById(userId);
  const signedAt = new Date().toLocaleString();

  let agreement = await agreementRepo.findOne({ bookingId: booking.id });
  const baseDoc = {
    bookingId: booking.id,
    userId: String(userId),
    propertyId: booking.propertyId,
    propertyTitle: booking.propertyTitle,
    locality: booking.locality,
    roomType: booking.roomType,
    tenantName: user?.name || String(signatureText).trim(),
    ownerName: property?.owner?.name || "Property Owner",
    moveInDate: booking.moveInDate,
    leaseMonths: booking.leaseMonths,
    monthlyRent: booking.firstMonthRent,
    securityDeposit: booking.depositAmount,
    signatureText: String(signatureText).trim(),
    signedAt,
    ipAddress,
    policeVerificationRequested: Boolean(policeVerificationRequested),
    status: "signed",
  };

  const docResult = generateAgreementDocument({
    id: agreement?.id || `AGR-${booking.id}`,
    ...baseDoc,
  });

  if (agreement) {
    agreement = await agreementRepo.updateById(agreement.id, {
      ...baseDoc,
      documentHtml: docResult.html,
    });
  } else {
    agreement = await agreementRepo.create({
      id: `AGR-${booking.id}`,
      ...baseDoc,
      documentHtml: docResult.html,
    });
  }

  const updatedBooking = await bookingRepo.updateById(booking.id, {
    status: "Confirmed",
    agreementSigned: true,
    signedAt,
    signatureText: baseDoc.signatureText,
    policeVerificationRequested: baseDoc.policeVerificationRequested,
  });

  if (property && !booking.agreementSigned) {
    await propertyRepo.updateById(property.id, {
      roomsAvailable: Math.max(0, Number(property.roomsAvailable || 1) - 1),
      bookingCount: Number(property.bookingCount || 0) + 1,
    });
  }

  await notificationRepo.create({
    id: `notif-${Date.now()}`,
    userId: String(userId),
    category: "Bookings",
    title: `Agreement Signed: ${booking.propertyTitle}`,
    body: `Agreement ${agreement.id} is finalized and archived in your vault.`,
    timeAgo: "Just now",
    unread: true,
    targetScreen: "ListingDetail",
    targetParams: { propertyId: booking.propertyId },
  });

  return { agreement, booking: updatedBooking };
};

const downloadAgreement = async (idOrBookingId, actor) => {
  const agreement = await getAgreementById(idOrBookingId, actor);
  return generateAgreementDocument(agreement);
};

export default {
  listMyAgreements,
  getAgreementById,
  signAgreement,
  downloadAgreement,
};
