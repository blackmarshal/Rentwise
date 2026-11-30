import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Fontisto from 'react-native-vector-icons/Fontisto';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomButton,
  CustomInput,
  ScreenContainer,
} from '../../components';

const LoginScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { user, updateUser } = useAppState();
  const [phone, setPhone] = useState(user.phone || '');

  const isPhoneValid = /^[6-9]\d{9}$/.test(phone.trim());

  const handleSendOtp = () => {
    if (!isPhoneValid) return;
    updateUser({ phone: phone.trim() });
    navigation.navigate('otpVerify', { phone: `+91 ${phone.trim()}`, nextRoute: 'mainTabs' });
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
            disabled={!isPhoneValid}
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
          onChangeText={text => setPhone(text.replace(/[^0-9]/g, '').slice(0, 10))}
        />
        <View style={styles.infoNote}>
          <BadgeTag
            label="Only used for verification — never shared"
            tone="primary"
            icon={<MaterialCommunityIcons name="lock-check-outline" size={12} color={currentTheme.primary} />}
          />
        </View>
      </AnimatedEntrance>

      <AnimatedEntrance index={3} style={styles.dividerRow}>
        <View style={[styles.line, { backgroundColor: currentTheme.border }]} />
        <Text style={[styles.orText, { color: currentTheme.textSecondary }]}>or</Text>
        <View style={[styles.line, { backgroundColor: currentTheme.border }]} />
      </AnimatedEntrance>

      <AnimatedEntrance index={4}>
        <CustomButton
          title="Continue With Google"
          variant="outline"
          onPressFunction={() => navigation.replace('mainTabs')}
          icon={<Fontisto name="google" color={currentTheme.primary} size={18} />}
        />
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  topBadge: {
    marginTop: 18,
    marginBottom: 14,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 30,
  },
  subTitle: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
  },
  infoNote: {
    marginTop: 12,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    gap: 12,
  },
  line: {
    flex: 1,
    height: 1,
  },
  orText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  footer: {
    gap: 12,
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupPrompt: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
  signupLink: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
  },
});

export default LoginScreen;
