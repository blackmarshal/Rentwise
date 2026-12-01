import { filterPropertyList, getAppStateSnapshot } from '../../services/appStorage';

export const getSetupSummary = () => {
  const snap = getAppStateSnapshot();
  const filteredProperties = filterPropertyList(
    snap.properties,
    snap.filters,
    snap.searchQuery
  );
  return {
    preferences: snap.preferences,
    matchCount: filteredProperties.length,
  };
};
