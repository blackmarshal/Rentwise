import { getAppStateSnapshot, subscribeAppState } from '../../services/appStorage';

export const getProfileState = () => {
  const snap = getAppStateSnapshot();
  return {
    user: snap.user,
    preferences: snap.preferences,
    savedIds: snap.savedIds,
    bookings: snap.bookings,
  };
};

export const subscribeProfileState = (
  cb: (next: ReturnType<typeof getProfileState>) => void
) => subscribeAppState(() => cb(getProfileState()));
