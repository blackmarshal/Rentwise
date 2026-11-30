import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { RentScoreBreakdown } from '../types';
import { AnimatedProgressBar } from './AnimatedEntrance';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface RentScoreBadgeProps {
  score: number;
  size?: number;
  showLabel?: boolean;
}

export const getScoreColor = (score: number, theme: ThemeColors) => {
  if (score >= 80) return theme.success;
  if (score >= 60) return theme.warning;
  return theme.error;
};

export const getScoreLabel = (score: number) => {
  if (score >= 85) return 'Excellent Value';
  if (score >= 70) return 'Good Value';
  if (score >= 55) return 'Fair';
  return 'Below Avg';
};

export const RentScoreBadge: React.FC<RentScoreBadgeProps> = ({
  score,
  size = 54,
  showLabel = false,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const color = getScoreColor(score, currentTheme);

  const strokeWidth = Math.max(4, Math.round(size * 0.09));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: Math.max(0, Math.min(100, score)) / 100,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress, score]);

  const strokeDashoffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  return (
    <View style={styles.row}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={currentTheme.border}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        <View style={StyleSheet.absoluteFillObject}>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text
              style={{
                fontFamily: FontFamily.extraBold,
                fontSize: Math.round(size * 0.3),
                color: currentTheme.textPrimary,
              }}
            >
              {score}
            </Text>
          </View>
        </View>
      </View>
      {showLabel ? (
        <View style={{ marginLeft: 10 }}>
          <Text style={[styles.scoreTitle, { color: currentTheme.textPrimary }]}>Rent Score</Text>
          <Text style={[styles.scoreCaption, { color }]}>{getScoreLabel(score)}</Text>
        </View>
      ) : null}
    </View>
  );
};

interface RentScoreBreakdownBarsProps {
  breakdown: RentScoreBreakdown;
}

export const RentScoreBreakdownBars: React.FC<RentScoreBreakdownBarsProps> = ({ breakdown }) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const rows = [
    { label: 'Price competitiveness', value: breakdown.price },
    { label: 'Amenities vs price', value: breakdown.amenities },
    { label: 'Location & safety', value: breakdown.safety },
    { label: 'Tenant reviews', value: breakdown.reviews },
  ];

  return (
    <View style={{ gap: 12 }}>
      {rows.map(item => {
        const barColor = getScoreColor(item.value, currentTheme);
        return (
          <View key={item.label}>
            <View style={styles.barHeader}>
              <Text style={[styles.barLabel, { color: currentTheme.textSecondary }]}>
                {item.label}
              </Text>
              <Text style={[styles.barVal, { color: currentTheme.textPrimary }]}>
                {item.value}/100
              </Text>
            </View>
            <AnimatedProgressBar progress={item.value / 100} height={7} color={barColor} />
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  scoreCaption: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    marginTop: 2,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  barLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  barVal: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
  },
});
