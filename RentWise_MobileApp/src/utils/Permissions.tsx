import { Platform } from 'react-native';
import {
  openSettings,
  PERMISSIONS,
  request,
  RESULTS,
} from 'react-native-permissions';

export interface PermissionResult {
  granted: boolean;
  blocked?: boolean;
  message?: string;
}

const isAcceptable = (status: string) =>
  status === RESULTS.GRANTED || status === RESULTS.LIMITED;

const Permissions = {
  requestCameraPermission: async (): Promise<PermissionResult> => {
    try {
      const perm =
        Platform.OS === 'android'
          ? PERMISSIONS.ANDROID.CAMERA
          : PERMISSIONS.IOS.CAMERA;
      const result = await request(perm);
      if (isAcceptable(result)) {
        return { granted: true };
      }
      if (result === RESULTS.BLOCKED) {
        return {
          granted: false,
          blocked: true,
          message: 'Camera access is blocked. Please enable it in Settings.',
        };
      }
      return {
        granted: false,
        message: 'Camera access is required to capture photos.',
      };
    } catch {
      return {
        granted: false,
        message: 'Unable to check camera permission.',
      };
    }
  },

  requestLibraryPermission: async (): Promise<PermissionResult> => {
    try {
      if (Platform.OS === 'android') {
        const sdk = Number(Platform.Version);
        const perm =
          sdk >= 33
            ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
            : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
        const result = await request(perm);
        if (isAcceptable(result)) {
          return { granted: true };
        }
        if (result === RESULTS.BLOCKED) {
          return {
            granted: false,
            blocked: true,
            message: 'Photo library access is blocked. Please enable it in Settings.',
          };
        }
        return {
          granted: false,
          message: 'Photo access is required to choose images.',
        };
      }

      const result = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
      if (isAcceptable(result)) {
        return { granted: true };
      }
      return {
        granted: false,
        blocked: result === RESULTS.BLOCKED,
        message: 'Photo library access is required to choose images.',
      };
    } catch {
      return {
        granted: false,
        message: 'Unable to check photo library permission.',
      };
    }
  },

  openAppSettings: () => openSettings().catch(() => {}),
};

export default Permissions;
