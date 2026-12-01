import { bookingApi, getStoredToken } from '../../networking/apiClient';
import { getAppStateSnapshot, patchAppState } from '../../services/appStorage';
import { BookingRecord } from '../../types';

export const getPropertyForBooking = (propertyId?: string) => {
  const properties = getAppStateSnapshot().properties;
  const targetId = propertyId || properties[0]?.id;
  return properties.find(p => p.id === targetId) || properties[0];
};

export const createBooking = async (payload: {
  propertyId: string;
  intent: 'Book Now' | 'Schedule Visit';
  moveInDate: string;
  roomType: string;
  leaseMonths: number;
}): Promise<BookingRecord> => {
  const saveLocalBooking = (booking: BookingRecord) => {
    const bookings = getAppStateSnapshot().bookings;
    const exists = bookings.some(b => b.id === booking.id);
    patchAppState({
      activeBooking: booking,
      bookings: exists
        ? bookings.map(b => (b.id === booking.id ? booking : b))
        : [booking, ...bookings],
    });
  };

  if (await getStoredToken()) {
    const created = await bookingApi.create(payload);
    saveLocalBooking(created);
    return created;
  }

  const properties = getAppStateSnapshot().properties;
  const prop = properties.find(p => p.id === payload.propertyId) || properties[0];
  const isVisit = payload.intent === 'Schedule Visit';
  const local: BookingRecord = {
    id: `RW-${Math.floor(100000 + Math.random() * 900000)}`,
    propertyId: prop.id,
    propertyTitle: prop.title,
    locality: prop.locality,
    roomType: payload.roomType,
    moveInDate: payload.moveInDate,
    leaseMonths: payload.leaseMonths,
    depositAmount: prop.cost.deposit,
    firstMonthRent: prop.cost.baseRent,
    totalPaid: isVisit ? 0 : prop.cost.deposit + prop.cost.baseRent,
    paymentMethod: 'GPay',
    paymentMode: 'Deposit + 1st Month',
    status: isVisit ? 'Visit Scheduled' : 'Pending Agreement',
    agreementSigned: false,
  };
  saveLocalBooking(local);
  return local;
};
