import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { MotionTiming } from '../utils/Animations';

interface CustomModalDialogProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  danger?: boolean;
  icon?: React.ReactNode;
}

export const CustomModalDialog: React.FC<CustomModalDialogProps> = ({
  visible,
  onClose,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  danger = false,
  icon,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: MotionTiming.fast,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 120,
          friction: 10,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.92);
    }
  }, [fadeAnim, scaleAnim, visible]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Animated.View
        style={[
          styles.overlay,
          { backgroundColor: currentTheme.overlay, opacity: fadeAnim },
        ]}
      >
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: currentTheme.surface,
              borderColor: currentTheme.border,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {icon ? (
            <View
              style={[
                styles.iconWrap,
                {
                  backgroundColor: danger ? currentTheme.errorSoft : currentTheme.primarySoft,
                },
              ]}
            >
              {icon}
            </View>
          ) : null}

          <Text style={[styles.title, { color: currentTheme.textPrimary }]}>{title}</Text>
          <Text style={[styles.message, { color: currentTheme.textSecondary }]}>{message}</Text>

          <View style={styles.row}>
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.8}
              style={[
                styles.btn,
                {
                  backgroundColor: currentTheme.background,
                  borderColor: currentTheme.border,
                  borderWidth: 1,
                },
              ]}
            >
              <Text style={[styles.btnText, { color: currentTheme.textPrimary }]}>
                {cancelLabel}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              activeOpacity={0.85}
              style={[
                styles.btn,
                {
                  backgroundColor: danger ? currentTheme.error : currentTheme.primary,
                },
              ]}
            >
              <Text style={[styles.btnText, { color: currentTheme.white }]}>
                {confirmLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    alignItems: 'center',
    elevation: 10,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 19,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 22,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  btn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
});
