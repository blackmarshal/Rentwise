import { bookingApi, getStoredToken } from '../../networking/apiClient';
import { getAppStateSnapshot, patchAppState } from '../../services/appStorage';
import { BookingRecord } from '../../types';

export const getActiveBooking = () => getAppStateSnapshot().activeBooking;

export const payBooking = async (payload: {
  bookingId: string;
  paymentMode: 'Deposit + 1st Month' | 'Deposit Only';
  paymentMethod: string;
  totalPaid: number;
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
    const updated = await bookingApi.pay(payload);
    saveLocalBooking(updated);
    return updated;
  }

  const base = getAppStateSnapshot().activeBooking!;
  const updated: BookingRecord = { ...base, ...payload };
  saveLocalBooking(updated);
  return updated;
};
