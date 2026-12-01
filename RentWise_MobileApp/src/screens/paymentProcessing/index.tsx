import React, { useCallback, useEffect, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { usePulseAnimation } from '../../utils/Animations';
import {
  AnimatedProgressBar,
  CustomButton,
  ScreenContainer,
  SectionCard,
  StateFeedbackView,
  formatINR,
} from '../../components';
import * as paymentProcessingController from './paymentProcessingController';
import styles from './stylesheet';

const STEPS = [
  'Verifying UPI / Gateway authorization...',
  'Locking your room inventory...',
  'Preparing pre-filled digital agreement...',
];

const PaymentProcessingScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const activeBooking = paymentProcessingController.getActiveBooking();
  const pulse = usePulseAnimation(0.55, 1, 700);
  const [stepIdx, setStepIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const paymentMode = route?.params?.paymentMode || activeBooking?.paymentMode || 'Deposit + 1st Month';
  const paymentMethod = route?.params?.paymentMethod || activeBooking?.paymentMethod || 'GPay';
  const totalPaid = route?.params?.totalPaid ?? activeBooking?.totalPaid ?? 18400;

  const processPayment = useCallback(async () => {
    setErrorMsg(null);
    setStepIdx(0);
    try {
      await new Promise<void>(r => setTimeout(() => r(), 650));
      setStepIdx(1);
      if (activeBooking?.id) {
        await paymentProcessingController.payBooking({
          bookingId: activeBooking.id,
          paymentMode,
          paymentMethod,
          totalPaid,
        });
      }
      await new Promise<void>(r => setTimeout(() => r(), 550));
      setStepIdx(2);
      await new Promise<void>(r => setTimeout(() => r(), 550));
      navigation.replace('agreement');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Payment verification failed. No amount was deducted.');
    }
  }, [activeBooking?.id, navigation, paymentMethod, paymentMode, totalPaid]);

  useEffect(() => {
    processPayment();
  }, [processPayment]);

  if (errorMsg) {
    return (
      <ScreenContainer title="Payment Status" onBack={() => navigation.goBack()} surfaceBackground>
        <StateFeedbackView
          tone="error"
          icon={<MaterialCommunityIcons name="alert-circle-outline" size={38} color={currentTheme.white} />}
          title="Payment couldn't be verified"
          description={errorMsg}
          primaryActionLabel="Retry Payment"
          onPrimaryAction={processPayment}
          secondaryActionLabel="Change Payment Method"
          onSecondaryAction={() => navigation.goBack()}
        />
      </ScreenContainer>
    );
  }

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
          Processing {formatINR(totalPaid)}
        </Text>
        <Text style={[styles.sub, { color: currentTheme.textSecondary }]}>
          Please do not press back while we verify with {paymentMethod}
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
        <View style={{ width: '100%', marginTop: 18 }}>
          <CustomButton
            title="Cancel"
            variant="outline"
            size="sm"
            onPressFunction={() => navigation.goBack()}
          />
        </View>
      </View>
    </ScreenContainer>
  );
};

export default PaymentProcessingScreen;
