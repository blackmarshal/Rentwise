import { getStoredToken, tenantApi } from '../../networking/apiClient';
import {
  getAppStateSnapshot,
  patchAppState,
  subscribeAppState,
  syncAllServerData,
} from '../../services/appStorage';

export const getTenantsState = () => getAppStateSnapshot().tenants;

export const subscribeTenantsState = (
  cb: (tenants: ReturnType<typeof getTenantsState>) => void
) => subscribeAppState(snap => cb(snap.tenants));

export const refreshTenants = async () => {
  patchAppState({ lastError: null }, false);
  await syncAllServerData();
  return getTenantsState();
};

export const sendRentReminder = async (tenantId: string) => {
  patchAppState({
    tenants: getAppStateSnapshot().tenants.map(t =>
      t.id === tenantId ? { ...t, reminderSent: true } : t
    ),
  });
  if (await getStoredToken()) {
    await tenantApi.remind(tenantId);
  }
};

export const flagTenantIssue = async (tenantId: string, reason?: string) => {
  if (await getStoredToken()) {
    const updated = await tenantApi.flag(tenantId, reason);
    patchAppState({
      tenants: getAppStateSnapshot().tenants.map(t => (t.id === tenantId ? updated : t)),
    });
  }
};
