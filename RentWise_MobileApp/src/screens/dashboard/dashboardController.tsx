import { getAppStateSnapshot } from '../../services/appStorage';

export const getDashboardSummary = () => {
  const snap = getAppStateSnapshot();
  return {
    user: snap.user,
    propertiesCount: snap.properties.length,
  };
};
