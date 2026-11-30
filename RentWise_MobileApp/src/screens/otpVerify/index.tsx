import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import {
  AnimatedEntrance,
  CustomButton,
  CustomInput,
  ScreenContainer,
} from '../../components';

const OtpVerifyScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const phone = route?.params?.phone || '+91 9876543210';
  const nextRoute = route?.params?.nextRoute || 'onboarding';

  const [otp, setOtp] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(28);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleVerify = (code?: string) => {
    const finalOtp = code || otp;
    if (finalOtp.length < 6) return;
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      navigation.replace(nextRoute);
    }, 450);
  };

  return (
    <ScreenContainer
      onBack={() => navigation.goBack()}
      surfaceBackground
      keyboardAware
      footer={
        <CustomButton
          title="Verify & Continue"
          isLoading={verifying}
          disabled={otp.length < 6}
          onPressFunction={() => handleVerify()}
        />
      }
    >
      <AnimatedEntrance index={0} style={{ marginTop: 18 }}>
        <View style={[styles.iconBadge, { backgroundColor: currentTheme.primary }]}>
          <MaterialCommunityIcons name="message-text-lock-outline" size={30} color={currentTheme.white} />
        </View>
      </AnimatedEntrance>

      <AnimatedEntrance index={1}>
        <Text style={[styles.title, { color: currentTheme.textPrimary }]}>Verify your number</Text>
        <View style={styles.phoneRow}>
          <Text style={[styles.sub, { color: currentTheme.textSecondary }]}>
            Code sent to <Text style={{ color: currentTheme.textPrimary, fontFamily: FontFamily.semiBold }}>{phone}</Text>
          </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.changeLink, { color: currentTheme.primary }]}>Change number</Text>
          </TouchableOpacity>
        </View>
      </AnimatedEntrance>

      <AnimatedEntrance index={2}>
        <CustomInput
          inputType="OTPInput"
          numberOfInputs={6}
          value={otp}
          onChange={setOtp}
          onComplete={code => {
            setOtp(code);
            handleVerify(code);
          }}
        />
      </AnimatedEntrance>

      <AnimatedEntrance index={3} style={styles.resendRow}>
        <Text style={[styles.resendLabel, { color: currentTheme.textSecondary }]}>
          {secondsLeft > 0 ? `Resend code in 00:${String(secondsLeft).padStart(2, '0')}` : 'Didn’t receive the SMS?'}
        </Text>
        {secondsLeft === 0 ? (
          <TouchableOpacity onPress={() => setSecondsLeft(30)}>
            <Text style={[styles.resendAction, { color: currentTheme.primary }]}>Resend OTP</Text>
          </TouchableOpacity>
        ) : null}
      </AnimatedEntrance>

      <AnimatedEntrance index={4}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            setOtp('374912');
            handleVerify('374912');
          }}
          style={[
            styles.autoReadBanner,
            {
              backgroundColor: currentTheme.primarySoft,
              borderColor: currentTheme.primary,
            },
          ]}
        >
          <MaterialCommunityIcons name="cellphone-message" size={20} color={currentTheme.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.autoTitle, { color: currentTheme.textPrimary }]}>
              Auto-read enabled — OTP fills automatically
            </Text>
            <Text style={[styles.autoSub, { color: currentTheme.textSecondary }]}>
              Tap here to simulate SMS Retriever autofill (374912)
            </Text>
          </View>
        </TouchableOpacity>
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  iconBadge: {
    width: 68,
    height: 68,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
  },
  phoneRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  sub: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
  },
  changeLink: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    marginBottom: 20,
  },
  resendLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
  resendAction: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
  },
  autoReadBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  autoTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  autoSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
});

export default OtpVerifyScreen;
