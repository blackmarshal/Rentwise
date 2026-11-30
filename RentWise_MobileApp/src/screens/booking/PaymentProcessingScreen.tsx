import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import { usePulseAnimation } from '../../utils/Animations';
import { AnimatedProgressBar, ScreenContainer, SectionCard, formatINR } from '../../components';

const STEPS = [
  'Verifying UPI / Gateway authorization...',
  'Locking your room inventory...',
  'Preparing pre-filled digital agreement...',
];

const PaymentProcessingScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { activeBooking } = useAppState();
  const pulse = usePulseAnimation(0.55, 1, 700);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStepIdx(1), 850);
    const t2 = setTimeout(() => setStepIdx(2), 1650);
    const t3 = setTimeout(() => navigation.replace('agreement'), 2400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [navigation]);

  return (
    <ScreenContainer surfaceBackground>
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.outerRing,
            { backgroundColor: currentTheme.primarySoft, opacity: pulse },
          ]}
        >
          <View style={[styles.innerRing, { backgroundColor: currentTheme.primary }]}>
            <MaterialCommunityIcons name="shield-sync-outline" size={38} color={currentTheme.white} />
          </View>
        </Animated.View>

        <Text style={[styles.title, { color: currentTheme.textPrimary }]}>
          Processing {formatINR(activeBooking?.totalPaid ?? 18400)}
        </Text>
        <Text style={[styles.sub, { color: currentTheme.textSecondary }]}>
          Please do not press back while we verify with {activeBooking?.paymentMethod || 'UPI'}
        </Text>

        <View style={{ width: '100%', marginTop: 26 }}>
          <AnimatedProgressBar progress={(stepIdx + 1) / STEPS.length} height={8} />
        </View>

        <SectionCard style={{ width: '100%', marginTop: 20 }}>
          {STEPS.map((label, idx) => {
            const done = idx < stepIdx;
            const current = idx === stepIdx;
            return (
              <View key={label} style={styles.stepRow}>
                <MaterialCommunityIcons
                  name={done ? 'check-circle' : current ? 'progress-clock' : 'circle-outline'}
                  size={18}
                  color={
                    done
                      ? currentTheme.success
                      : current
                      ? currentTheme.primary
                      : currentTheme.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.stepLabel,
                    {
                      color: current || done ? currentTheme.textPrimary : currentTheme.textSecondary,
                      fontFamily: current ? FontFamily.semiBold : FontFamily.regular,
                    },
                  ]}
                >
                  {label}
                </Text>
              </View>
            );
          })}
        </SectionCard>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  outerRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  innerRing: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 24,
  },
  sub: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 7,
  },
  stepLabel: {
    fontSize: 13,
  },
});

export default PaymentProcessingScreen;
