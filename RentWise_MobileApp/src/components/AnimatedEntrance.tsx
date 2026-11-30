import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleProp, View, ViewStyle } from 'react-native';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { MotionTiming, useEntranceAnimation } from '../utils/Animations';

interface AnimatedEntranceProps {
  children: React.ReactNode;
  index?: number;
  delay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
}

export const AnimatedEntrance: React.FC<AnimatedEntranceProps> = ({
  children,
  index = 0,
  delay = 0,
  distance = 12,
  style,
}) => {
  const animStyle = useEntranceAnimation(index, delay, distance);
  return <Animated.View style={[animStyle, style]}>{children}</Animated.View>;
};

interface AnimatedProgressBarProps {
  progress: number; // 0 to 1
  height?: number;
  color?: string;
  trackColor?: string;
  style?: StyleProp<ViewStyle>;
}

export const AnimatedProgressBar: React.FC<AnimatedProgressBarProps> = ({
  progress,
  height = 8,
  color,
  trackColor,
  style,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const clamped = Math.max(0, Math.min(1, progress));
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: clamped,
      duration: MotionTiming.standard,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [anim, clamped]);

  const widthInterpolate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={[
        {
          height,
          borderRadius: height / 2,
          backgroundColor: trackColor || currentTheme.border,
          overflow: 'hidden',
          width: '100%',
        },
        style,
      ]}
    >
      <Animated.View
        style={{
          height: '100%',
          width: widthInterpolate,
          borderRadius: height / 2,
          backgroundColor: color || currentTheme.primary,
        }}
      />
    </View>
  );
};
