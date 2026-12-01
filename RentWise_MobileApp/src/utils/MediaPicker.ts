import { Alert } from 'react-native';
import ImagePicker, { Image } from 'react-native-image-crop-picker';
import Permissions from './Permissions';
import { PickedMedia } from '../types';

const toPickedMedia = (asset: Partial<Image> & { path: string }, index = 0): PickedMedia => {
  const mime = asset.mime || 'image/jpeg';
  const ext = mime.split('/')[1] || (mime.startsWith('video/') ? 'mp4' : 'jpg');
  const rawName = asset.filename || asset.path.split('/').pop();
  const prefix = mime.startsWith('video/') ? 'video' : 'photo';
  return {
    uri: asset.path,
    name: rawName || `${prefix}-${Date.now()}-${index}.${ext}`,
    type: mime,
    size: asset.size,
  };
};

const showPermissionBlockedAlert = (message: string) => {
  Alert.alert('Permission Required', message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Open Settings', onPress: () => Permissions.openAppSettings() },
  ]);
};

export const pickSingleImage = async (
  cropping = true
): Promise<PickedMedia | null> => {
  const perm = await Permissions.requestLibraryPermission();
  if (!perm.granted) {
    if (perm.blocked) {
      showPermissionBlockedAlert(perm.message || 'Enable photo access in Settings.');
    } else {
      Alert.alert('Permission Needed', perm.message || 'Please allow photo access.');
    }
    return null;
  }

  try {
    const result = await ImagePicker.openPicker({
      width: 900,
      height: 900,
      cropping,
      compressImageQuality: 0.82,
      mediaType: 'photo',
    });
    return toPickedMedia(result);
  } catch (err: any) {
    if (err?.code === 'E_PICKER_CANCELLED') return null;
    Alert.alert('Image Selection Error', err?.message || 'Could not select image.');
    return null;
  }
};

export const captureImageFromCamera = async (
  cropping = true
): Promise<PickedMedia | null> => {
  const perm = await Permissions.requestCameraPermission();
  if (!perm.granted) {
    if (perm.blocked) {
      showPermissionBlockedAlert(perm.message || 'Enable camera access in Settings.');
    } else {
      Alert.alert('Permission Needed', perm.message || 'Please allow camera access.');
    }
    return null;
  }

  try {
    const result = await ImagePicker.openCamera({
      width: 900,
      height: 900,
      cropping,
      compressImageQuality: 0.82,
      mediaType: 'photo',
    });
    return toPickedMedia(result);
  } catch (err: any) {
    if (err?.code === 'E_PICKER_CANCELLED') return null;
    Alert.alert('Camera Error', err?.message || 'Could not capture photo.');
    return null;
  }
};

export const pickMultipleImages = async (
  maxFiles = 8
): Promise<PickedMedia[]> => {
  const perm = await Permissions.requestLibraryPermission();
  if (!perm.granted) {
    if (perm.blocked) {
      showPermissionBlockedAlert(perm.message || 'Enable photo access in Settings.');
    } else {
      Alert.alert('Permission Needed', perm.message || 'Please allow photo access.');
    }
    return [];
  }

  try {
    const results = await ImagePicker.openPicker({
      multiple: true,
      maxFiles,
      compressImageQuality: 0.8,
      mediaType: 'photo',
    });
    const list = Array.isArray(results) ? results : [results];
    return list.map((item, idx) => toPickedMedia(item, idx));
  } catch (err: any) {
    if (err?.code === 'E_PICKER_CANCELLED') return [];
    Alert.alert('Image Selection Error', err?.message || 'Could not select images.');
    return [];
  }
};

export const pickSingleVideo = async (): Promise<PickedMedia | null> => {
  const perm = await Permissions.requestLibraryPermission();
  if (!perm.granted) {
    if (perm.blocked) {
      showPermissionBlockedAlert(perm.message || 'Enable media access in Settings.');
    } else {
      Alert.alert('Permission Needed', perm.message || 'Please allow gallery access.');
    }
    return null;
  }

  try {
    const result = await ImagePicker.openPicker({
      mediaType: 'video',
    });
    return toPickedMedia(result);
  } catch (err: any) {
    if (err?.code === 'E_PICKER_CANCELLED') return null;
    Alert.alert('Video Selection Error', err?.message || 'Could not select video.');
    return null;
  }
};

export const captureVideoFromCamera = async (): Promise<PickedMedia | null> => {
  const perm = await Permissions.requestCameraPermission();
  if (!perm.granted) {
    if (perm.blocked) {
      showPermissionBlockedAlert(perm.message || 'Enable camera access in Settings.');
    } else {
      Alert.alert('Permission Needed', perm.message || 'Please allow camera access.');
    }
    return null;
  }

  try {
    const result = await ImagePicker.openCamera({
      mediaType: 'video',
    });
    return toPickedMedia(result);
  } catch (err: any) {
    if (err?.code === 'E_PICKER_CANCELLED') return null;
    Alert.alert('Camera Error', err?.message || 'Could not record walkthrough video.');
    return null;
  }
};
