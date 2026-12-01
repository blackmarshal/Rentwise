import { getStoredToken, mediaApi, propertyApi } from '../../networking/apiClient';
import { getAppStateSnapshot, patchAppState } from '../../services/appStorage';
import { PickedMedia, Property } from '../../types';

export const getPropertyForEdit = (propertyId?: string): Property | undefined => {
  if (!propertyId) return undefined;
  return getAppStateSnapshot().properties.find(p => p.id === propertyId);
};

export const uploadPropertyPhotos = async (mediaList: PickedMedia[]): Promise<string[]> => {
  const res = await mediaApi.uploadMultiple(mediaList, 'properties');
  return (res.files || []).map(f => f.relativeUrl || f.url);
};

export const uploadPropertyVideo = async (media: PickedMedia): Promise<string> => {
  const res = await mediaApi.uploadSingle(media, 'properties');
  return res.relativeUrl || res.url;
};

export const addProperty = async (property: Property): Promise<Property> => {
  const current = getAppStateSnapshot().properties;
  if (await getStoredToken()) {
    const created = await propertyApi.create(property);
    patchAppState({ properties: [created, ...current] });
    return created;
  }
  patchAppState({ properties: [property, ...current] });
  return property;
};

export const updateProperty = async (id: string, patch: Partial<Property>) => {
  patchAppState({
    properties: getAppStateSnapshot().properties.map(p =>
      p.id === id ? { ...p, ...patch } : p
    ),
  });
  if (await getStoredToken()) {
    try {
      const updated = await propertyApi.update(id, patch);
      patchAppState({
        properties: getAppStateSnapshot().properties.map(p => (p.id === id ? updated : p)),
      });
    } catch (err: any) {
      patchAppState({ lastError: err?.message || 'Property updated locally' }, false);
    }
  }
};
