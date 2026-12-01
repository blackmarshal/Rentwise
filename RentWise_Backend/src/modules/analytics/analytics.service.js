import { ENV } from "../../config/env.js";
import { AppError } from "../../utils/errors.js";
import { normalizeProperty, propertyRepo } from "../properties/property.service.js";
import { tenantRepo } from "../tenants/tenant.route.js";
import { bookingRepo } from "../booking/booking.route.js";

const getLandlordAnalytics = async (userId) => {
  const rawProps = await propertyRepo.find({ isDeleted: false });
  const allProps = rawProps.map(normalizeProperty);
  const owned = allProps.filter((p) => String(p.ownerId) === String(userId));
  const portfolio = owned.length > 0 || !ENV.ALLOW_DEMO_DATA ? owned : allProps;

  const tenants = await tenantRepo.find({});
  const activeTenants = tenants.filter((t) => t.isActive);

  const totalViews7d = portfolio.reduce((s, p) => s + Number(p.views7d || 0), 0);
  const totalEnquiries = portfolio.reduce((s, p) => s + Number(p.enquiriesCount || 0), 0);
  const totalCompares = portfolio.reduce((s, p) => s + Number(p.comparesCount || 0), 0);
  const totalVisits = portfolio.reduce((s, p) => s + Number(p.visitsCount || 0), 0);
  const monthlyEarnings = activeTenants.reduce((s, t) => s + Number(t.monthlyRent || 0), 0);
  const visitConversionRate =
    totalViews7d > 0 ? Number(((totalVisits / totalViews7d) * 100).toFixed(1)) : 0;

  return {
    summary: {
      totalProperties: portfolio.length,
      availableProperties: portfolio.filter((p) => p.status === "Available").length,
      totalViews7d,
      totalEnquiries,
      totalCompares,
      totalVisits,
      visitConversionRate,
      activeTenantsCount: activeTenants.length,
      monthlyEarnings,
    },
    properties: portfolio.map((p) => ({
      id: p.id,
      title: p.title,
      status: p.status,
      rentScore: p.rentScore,
      views7d: p.views7d || 0,
      comparesCount: p.comparesCount || 0,
      visitsCount: p.visitsCount || 0,
      roomsAvailable: p.roomsAvailable || 0,
      totalRooms: p.totalRooms || 0,
    })),
  };
};

const getPlatformOverview = async () => {
  const rawProps = await propertyRepo.find({ isDeleted: false });
  const properties = rawProps.map(normalizeProperty);
  const bookings = await bookingRepo.find({});

  const avgRent = properties.length
    ? Math.round(
        properties.reduce((s, p) => s + Number(p.cost?.baseRent ?? 0), 0) / properties.length
      )
    : 0;
  const avgRentScore = properties.length
    ? Math.round(properties.reduce((s, p) => s + Number(p.rentScore || 0), 0) / properties.length)
    : 0;

  return {
    totalListings: properties.length,
    verifiedListings: properties.filter((p) => p.verified).length,
    averageBaseRent: avgRent,
    averageRentScore: avgRentScore,
    totalBookings: bookings.length,
  };
};

const trackEvent = async (propertyId, eventType) => {
  const prop = await propertyRepo.findById(propertyId);
  if (!prop || prop.isDeleted) {
    throw new AppError("Property not found", 404, "PROPERTY_NOT_FOUND");
  }

  const fieldMap = {
    view: "views7d",
    compare: "comparesCount",
    enquiry: "enquiriesCount",
    visit: "visitsCount",
  };
  const field = fieldMap[eventType];
  if (!field) {
    throw new AppError(
      "Invalid eventType. Use view, compare, enquiry, or visit",
      400,
      "VALIDATION_ERROR"
    );
  }

  return propertyRepo.updateById(prop.id, {
    [field]: Number(prop[field] || 0) + 1,
  });
};

export default {
  getLandlordAnalytics,
  getPlatformOverview,
  trackEvent,
};
