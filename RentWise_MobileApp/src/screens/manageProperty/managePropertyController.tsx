import { getStoredToken, propertyApi } from '../../networking/apiClient';
import { getAppStateSnapshot, patchAppState, subscribeAppState } from '../../services/appStorage';
import { Property } from '../../types';

export const getManagedProperty = (propertyId?: string) => {
  const properties = getAppStateSnapshot().properties;
  const targetId = propertyId || properties[0]?.id;
  return properties.find(p => p.id === targetId) || properties[0];
};

export const subscribeManagedProperty = (
  propertyId: string | undefined,
  cb: (prop: Property) => void
) => subscribeAppState(() => cb(getManagedProperty(propertyId)));

export const updatePropertyStatus = async (id: string, status: Property['status']) => {
  patchAppState({
    properties: getAppStateSnapshot().properties.map(p =>
      p.id === id ? { ...p, status } : p
    ),
  });
  if (await getStoredToken()) {
    try {
      const updated = await propertyApi.update(id, { status });
      patchAppState({
        properties: getAppStateSnapshot().properties.map(p => (p.id === id ? updated : p)),
      });
    } catch (err: any) {
      patchAppState({ lastError: err?.message || 'Property updated locally' }, false);
    }
  }
};
