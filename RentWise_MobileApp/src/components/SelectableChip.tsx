import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { MotionTiming, usePressScaleAnimation } from '../utils/Animations';

interface SelectableChipProps {
  label: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  shape?: 'pill' | 'tile';
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const SelectableChip: React.FC<SelectableChipProps> = ({
  label,
  subtitle,
  selected,
  onPress,
  shape = 'pill',
  icon,
  style,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { scale, onPressIn, onPressOut } = usePressScaleAnimation(0.96);

  const isTile = shape === 'tile';

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={onPress}
        style={[
          isTile ? styles.tile : styles.pill,
          {
            backgroundColor: selected ? currentTheme.primarySoft : currentTheme.surface,
            borderColor: selected ? currentTheme.primary : currentTheme.border,
            borderWidth: selected ? 1.5 : 1,
          },
        ]}
      >
        {icon ? <View style={{ marginRight: isTile ? 0 : 6, marginBottom: isTile ? 6 : 0 }}>{icon}</View> : null}
        <Text
          style={[
            isTile ? styles.tileLabel : styles.pillLabel,
            {
              color: selected ? currentTheme.primary : currentTheme.textPrimary,
              fontFamily: selected ? FontFamily.semiBold : FontFamily.medium,
            },
          ]}
        >
          {label}
        </Text>
        {isTile && subtitle ? (
          <Text
            style={[
              styles.tileSub,
              { color: selected ? currentTheme.primary : currentTheme.textSecondary },
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </Pressable>
    </Animated.View>
  );
};

interface CustomToggleProps {
  value: boolean;
  onValueChange: (val: boolean) => void;
  disabled?: boolean;
}

export const CustomToggle: React.FC<CustomToggleProps> = ({
  value,
  onValueChange,
  disabled = false,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const translateX = useRef(new Animated.Value(value ? 20 : 2)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: value ? 22 : 2,
      duration: MotionTiming.fast,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [translateX, value]);

  return (
    <Pressable
      onPress={() => !disabled && onValueChange(!value)}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={[
        styles.toggleTrack,
        {
          backgroundColor: value ? currentTheme.primary : currentTheme.disabled,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.toggleThumb,
          {
            backgroundColor: currentTheme.white,
            transform: [{ translateX }],
          },
        ]}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    minHeight: 40,
    borderRadius: 999,
  },
  pillLabel: {
    fontSize: 13,
  },
  tile: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 16,
    minHeight: 68,
    justifyContent: 'center',
  },
  tileLabel: {
    fontSize: 14,
  },
  tileSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 3,
  },
  toggleTrack: {
    width: 48,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 2,
  },
});
