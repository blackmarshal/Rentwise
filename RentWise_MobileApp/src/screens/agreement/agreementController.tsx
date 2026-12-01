import { bookingApi, getStoredToken } from '../../networking/apiClient';
import { getAppStateSnapshot, patchAppState, syncAllServerData } from '../../services/appStorage';
import { BookingRecord } from '../../types';

export const getAgreementInitialData = () => {
  const snap = getAppStateSnapshot();
  return {
    user: snap.user,
    activeBooking: snap.activeBooking,
  };
};

export const signAgreement = async (payload: {
  bookingId: string;
  signatureText: string;
  policeVerificationRequested: boolean;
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
    const updated = await bookingApi.signAgreement(payload);
    saveLocalBooking(updated);
    await syncAllServerData();
    return updated;
  }

  const base = getAppStateSnapshot().activeBooking!;
  const updated: BookingRecord = {
    ...base,
    status: 'Confirmed',
    agreementSigned: true,
    signedAt: new Date().toLocaleString(),
    signatureText: payload.signatureText,
    policeVerificationRequested: payload.policeVerificationRequested,
  };
  saveLocalBooking(updated);
  return updated;
};
