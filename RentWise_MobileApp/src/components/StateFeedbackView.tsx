import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import CustomButton from './CustomButton';
import { AnimatedEntrance } from './AnimatedEntrance';

interface StateFeedbackViewProps {
  icon: React.ReactNode;
  tone?: 'primary' | 'success' | 'warning' | 'error';
  title: string;
  description: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  children?: React.ReactNode;
}

export const StateFeedbackView: React.FC<StateFeedbackViewProps> = ({
  icon,
  tone = 'primary',
  title,
  description,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
  children,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const ringPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 110,
      friction: 8,
      useNativeDriver: true,
    }).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(ringPulse, {
          toValue: 1.08,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(ringPulse, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [ringPulse, scaleAnim]);

  const toneColors = (() => {
    switch (tone) {
      case 'success':
        return { outer: currentTheme.successSoft, inner: currentTheme.success };
      case 'warning':
        return { outer: currentTheme.warningSoft, inner: currentTheme.warning };
      case 'error':
        return { outer: currentTheme.errorSoft, inner: currentTheme.error };
      case 'primary':
      default:
        return { outer: currentTheme.primarySoft, inner: currentTheme.primary };
    }
  })();

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.outerCircle,
          {
            backgroundColor: toneColors.outer,
            transform: [{ scale: ringPulse }],
          },
        ]}
      >
        <Animated.View
          style={[
            styles.innerCircle,
            {
              backgroundColor: toneColors.inner,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {icon}
        </Animated.View>
      </Animated.View>

      <AnimatedEntrance index={1}>
        <Text style={[styles.title, { color: currentTheme.textPrimary }]}>{title}</Text>
      </AnimatedEntrance>

      <AnimatedEntrance index={2}>
        <Text style={[styles.description, { color: currentTheme.textSecondary }]}>
          {description}
        </Text>
      </AnimatedEntrance>

      {children ? (
        <AnimatedEntrance index={3} style={{ width: '100%', marginTop: 20 }}>
          {children}
        </AnimatedEntrance>
      ) : null}

      {(primaryActionLabel || secondaryActionLabel) && (
        <AnimatedEntrance index={4} style={styles.actions}>
          {primaryActionLabel && onPrimaryAction ? (
            <CustomButton title={primaryActionLabel} onPressFunction={onPrimaryAction} />
          ) : null}
          {secondaryActionLabel && onSecondaryAction ? (
            <CustomButton
              title={secondaryActionLabel}
              variant="outline"
              onPressFunction={onSecondaryAction}
            />
          ) : null}
        </AnimatedEntrance>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  outerCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  innerCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  actions: {
    width: '100%',
    gap: 12,
    marginTop: 26,
  },
});
