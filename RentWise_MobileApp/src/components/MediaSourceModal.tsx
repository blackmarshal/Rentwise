import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { BottomSheetModal } from './BottomSheetModal';

interface MediaSourceModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  onCamera: () => void;
  onGallery: () => void;
  onRemove?: () => void;
  cameraLabel?: string;
  cameraSubtitle?: string;
  galleryLabel?: string;
  gallerySubtitle?: string;
  cameraIcon?: string;
  galleryIcon?: string;
}

export const MediaSourceModal: React.FC<MediaSourceModalProps> = ({
  visible,
  onClose,
  title = 'Select Photo',
  subtitle = 'Choose a camera capture or gallery image',
  onCamera,
  onGallery,
  onRemove,
  cameraLabel = 'Take Photo',
  cameraSubtitle = 'Capture live photo with camera',
  galleryLabel = 'Choose from Gallery',
  gallerySubtitle = 'Pick high-resolution photos from device storage',
  cameraIcon = 'camera',
  galleryIcon = 'image',
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();

  return (
    <BottomSheetModal visible={visible} onClose={onClose} title={title} subtitle={subtitle}>
      <View style={{ gap: 10 }}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            onClose();
            setTimeout(onCamera, 180);
          }}
          style={[
            styles.optionRow,
            { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
          ]}
        >
          <View style={[styles.iconBox, { backgroundColor: currentTheme.primarySoft }]}>
            <Feather name={cameraIcon as any} size={20} color={currentTheme.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.optionTitle, { color: currentTheme.textPrimary }]}>
              {cameraLabel}
            </Text>
            <Text style={[styles.optionSub, { color: currentTheme.textSecondary }]}>
              {cameraSubtitle}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={currentTheme.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            onClose();
            setTimeout(onGallery, 180);
          }}
          style={[
            styles.optionRow,
            { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
          ]}
        >
          <View style={[styles.iconBox, { backgroundColor: currentTheme.successSoft }]}>
            <Feather name={galleryIcon as any} size={20} color={currentTheme.success} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.optionTitle, { color: currentTheme.textPrimary }]}>
              {galleryLabel}
            </Text>
            <Text style={[styles.optionSub, { color: currentTheme.textSecondary }]}>
              {gallerySubtitle}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={currentTheme.textSecondary} />
        </TouchableOpacity>

        {onRemove ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              onClose();
              onRemove();
            }}
            style={[
              styles.optionRow,
              { backgroundColor: currentTheme.errorSoft, borderColor: currentTheme.error },
            ]}
          >
            <View style={[styles.iconBox, { backgroundColor: currentTheme.surface }]}>
              <Feather name="trash-2" size={19} color={currentTheme.error} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.optionTitle, { color: currentTheme.error }]}>
                Remove Current Photo
              </Text>
            </View>
          </TouchableOpacity>
        ) : null}
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
  },
  optionSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
});
