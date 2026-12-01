import { INITIAL_FILTERS } from '../../data/mockData';
import { authApi } from '../../networking/apiClient';
import {
  patchAppState,
  retryServerConnection,
  syncAllServerData,
} from '../../services/appStorage';

export const resetSearchAndFilters = () => {
  patchAppState({ filters: INITIAL_FILTERS, searchQuery: '' }, false);
};

export const retryConnection = () => retryServerConnection();

export const checkServerHealthAndSync = async () => {
  await authApi.health();
  patchAppState({ lastError: null, networkStatus: 'online' }, false);
  await syncAllServerData();
};
