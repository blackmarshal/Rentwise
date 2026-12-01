import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

export const MotionTiming = {
  fast: 160,
  standard: 280,
  entrance: 380,
  staggerStep: 55,
};

export const useEntranceAnimation = (index = 0, delayOffset = 0, translateDistance = 12) => {
  const shouldAnimate = index < 5;
  const opacity = useRef(new Animated.Value(shouldAnimate ? 0 : 1)).current;
  const translateY = useRef(new Animated.Value(shouldAnimate ? translateDistance : 0)).current;

  useEffect(() => {
    if (!shouldAnimate) return;
    const delay = delayOffset + Math.min(index, 4) * MotionTiming.staggerStep;
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: MotionTiming.entrance,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: MotionTiming.entrance,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [delayOffset, index, opacity, shouldAnimate, translateY]);

  return { opacity, transform: [{ translateY }] };
};

export const usePressScaleAnimation = (pressedScale = 0.97) => {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.timing(scale, {
      toValue: pressedScale,
      duration: MotionTiming.fast,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      tension: 180,
      friction: 14,
      useNativeDriver: true,
    }).start();
  };

  return { scale, onPressIn, onPressOut };
};

export const usePulseAnimation = (minOpacity = 0.45, maxOpacity = 1, duration = 900) => {
  const pulse = useRef(new Animated.Value(minOpacity)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: maxOpacity,
          duration,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: minOpacity,
          duration,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [duration, maxOpacity, minOpacity, pulse]);

  return pulse;
};
