import React, { useState } from 'react';
import { Text, View } from 'react-native';
import Fontisto from 'react-native-vector-icons/Fontisto';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomButton,
  CustomInput,
  ScreenContainer,
} from '../../components';
import * as loginController from './loginController';
import styles from './stylesheet';

const LoginScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [phone, setPhone] = useState(loginController.getInitialPhone());
  const [sending, setSending] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isPhoneValid = /^[6-9]\d{9}$/.test(phone.trim());

  const handleSendOtp = async () => {
    if (!isPhoneValid) return;
    setErrorMsg(null);
    setSending(true);
    try {
      const cleanPhone = phone.trim();
      await loginController.savePhoneLocally(cleanPhone);
      const res = await loginController.sendOtpCode(cleanPhone, 'login');
      navigation.navigate('otpVerify', {
        phone: `+91 ${cleanPhone}`,
        rawPhone: cleanPhone,
        devOtp: res.devOtp,
        nextRoute: 'mainTabs',
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to send OTP. Check your server connection.');
    } finally {
      setSending(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setGoogleLoading(true);
    try {
      await loginController.signInWithGoogle();
      navigation.reset({
        index: 0,
        routes: [{ name: 'mainTabs' }],
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Google sign-in failed. Please retry.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <ScreenContainer
      scrollable
      keyboardAware
      surfaceBackground
      footer={
        <View style={styles.footer}>
          <CustomButton
            title="Send OTP"
            isLoading={sending}
            disabled={!isPhoneValid || sending}
            onPressFunction={handleSendOtp}
          />
          <View style={styles.signupRow}>
            <Text style={[styles.signupPrompt, { color: currentTheme.textSecondary }]}>
              Don't have an account?{' '}
            </Text>
            <Text
              onPress={() => navigation.navigate('register')}
              style={[styles.signupLink, { color: currentTheme.primary }]}
            >
              Create account
            </Text>
          </View>
        </View>
      }
    >
      <AnimatedEntrance index={0} style={styles.topBadge}>
        <View style={[styles.iconBox, { backgroundColor: currentTheme.primarySoft }]}>
          <MaterialCommunityIcons name="shield-lock-outline" size={28} color={currentTheme.primary} />
        </View>
      </AnimatedEntrance>

      <AnimatedEntrance index={1}>
        <Text style={[styles.title, { color: currentTheme.textPrimary }]}>Welcome back</Text>
        <Text style={[styles.subTitle, { color: currentTheme.textSecondary }]}>
          Sign in with your verified Indian mobile number. No password needed.
        </Text>
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 22 }}>
        <CustomInput
          inputType="Text"
          PhoneEnabled
          countryCode={[{ id: 91, label: '+91', value: '91' }]}
          labelText="Phone number"
          placeholder="10-digit mobile number"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={text => {
            setErrorMsg(null);
            setPhone(text.replace(/[^0-9]/g, '').slice(0, 10));
          }}
        />
        <View style={styles.infoNote}>
          <BadgeTag
            label="Only used for verification — never shared"
            tone="primary"
            icon={<MaterialCommunityIcons name="lock-check-outline" size={12} color={currentTheme.primary} />}
          />
        </View>
      </AnimatedEntrance>

      {errorMsg ? (
        <View style={[styles.errorBanner, { backgroundColor: currentTheme.errorSoft, borderColor: currentTheme.error }]}>
          <Text style={[styles.errorText, { color: currentTheme.error }]}>{errorMsg}</Text>
        </View>
      ) : null}

      <AnimatedEntrance index={3} style={styles.dividerRow}>
        <View style={[styles.line, { backgroundColor: currentTheme.border }]} />
        <Text style={[styles.orText, { color: currentTheme.textSecondary }]}>or</Text>
        <View style={[styles.line, { backgroundColor: currentTheme.border }]} />
      </AnimatedEntrance>

      <AnimatedEntrance index={4}>
        <CustomButton
          title="Continue With Google"
          variant="outline"
          isLoading={googleLoading}
          onPressFunction={handleGoogle}
          icon={<Fontisto name="google" color={currentTheme.primary} size={18} />}
        />
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

export default LoginScreen;
