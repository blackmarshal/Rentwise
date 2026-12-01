import { getAppStateSnapshot, patchAppState } from '../../services/appStorage';
import { BookingRecord } from '../../types';

export const getActiveBooking = (): BookingRecord | null =>
  getAppStateSnapshot().activeBooking;

export const updateActiveBooking = (booking: BookingRecord) => {
  patchAppState({ activeBooking: booking }, false);
};
