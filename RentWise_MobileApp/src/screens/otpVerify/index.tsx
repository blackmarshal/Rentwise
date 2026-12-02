import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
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
import * as otpVerifyController from './otpVerifyController';
import styles from './stylesheet';

const OtpVerifyScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();

  const phone = route?.params?.phone || '+91 9876543210';
  const rawPhone = route?.params?.rawPhone || phone.replace(/\D/g, '').slice(-10);
  const nextRoute = route?.params?.nextRoute || 'onboarding';
  const pendingUser = route?.params?.pendingUser || {};

  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(route?.params?.devOtp || null);
  const [secondsLeft, setSecondsLeft] = useState(28);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleVerify = async (code?: string) => {
    const finalOtp = (code || otp).trim();
    if (finalOtp.length < 6 || verifying) return;
    setErrorMsg(null);
    setVerifying(true);
    try {
      const res = await otpVerifyController.verifyOtpAndSignIn({
        ...pendingUser,
        phone: rawPhone,
        otp: finalOtp,
      });
      const targetRoute = res.isNewUser && nextRoute === 'mainTabs' ? 'onboarding' : nextRoute;
      navigation.reset({
        index: 0,
        routes: [{ name: targetRoute }],
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Verification failed. Please check the OTP and retry.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (resending) return;
    setErrorMsg(null);
    setResending(true);
    try {
      const res = await otpVerifyController.sendOtpCode(rawPhone, 'login');
      setDevOtp(res.devOtp || null);
      setSecondsLeft(30);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to resend OTP.');
    } finally {
      setResending(false);
    }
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
          disabled={otp.length < 6 || verifying}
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
            Code sent to{' '}
            <Text style={{ color: currentTheme.textPrimary, fontFamily: FontFamily.semiBold }}>
              {phone}
            </Text>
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
          onChange={(val: string) => {
            setErrorMsg(null);
            setOtp(val);
          }}
          onComplete={code => {
            setOtp(code);
            handleVerify(code);
          }}
        />
      </AnimatedEntrance>

      {errorMsg ? (
        <View style={[styles.errorBanner, { backgroundColor: currentTheme.errorSoft, borderColor: currentTheme.error }]}>
          <Text style={[styles.errorText, { color: currentTheme.error }]}>{errorMsg}</Text>
        </View>
      ) : null}

      <AnimatedEntrance index={3} style={styles.resendRow}>
        <Text style={[styles.resendLabel, { color: currentTheme.textSecondary }]}>
          {secondsLeft > 0
            ? `Resend code in 00:${String(secondsLeft).padStart(2, '0')}`
            : 'Didn’t receive the SMS?'}
        </Text>
        {secondsLeft === 0 ? (
          <TouchableOpacity disabled={resending} onPress={handleResend}>
            <Text style={[styles.resendAction, { color: currentTheme.primary }]}>
              {resending ? 'Sending...' : 'Resend OTP'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </AnimatedEntrance>

      {devOtp ? (
        <AnimatedEntrance index={4}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setOtp(devOtp);
              handleVerify(devOtp);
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
                Auto-read ready — tap to fill OTP ({devOtp})
              </Text>
              <Text style={[styles.autoSub, { color: currentTheme.textSecondary }]}>
                Verifies directly against the RentWise auth server
              </Text>
            </View>
          </TouchableOpacity>
        </AnimatedEntrance>
      ) : null}
    </ScreenContainer>
  );
};

export default OtpVerifyScreen;
