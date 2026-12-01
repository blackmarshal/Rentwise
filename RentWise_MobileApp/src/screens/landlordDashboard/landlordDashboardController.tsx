import {
  getAppStateSnapshot,
  patchAppState,
  subscribeAppState,
  syncAllServerData,
} from '../../services/appStorage';

export const getLandlordDashboardState = () => {
  const snap = getAppStateSnapshot();
  return {
    properties: snap.properties,
    tenants: snap.tenants,
  };
};

export const subscribeLandlordDashboardState = (
  cb: (next: ReturnType<typeof getLandlordDashboardState>) => void
) => subscribeAppState(() => cb(getLandlordDashboardState()));

export const refreshDashboard = async () => {
  patchAppState({ lastError: null }, false);
  await syncAllServerData();
  return getLandlordDashboardState();
};
