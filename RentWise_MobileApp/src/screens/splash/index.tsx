import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import Fontisto from 'react-native-vector-icons/Fontisto';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { BadgeTag, CustomButton } from '../../components';

const { height } = Dimensions.get('screen');

const SplashScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const insets = useSafeAreaInsets();

  const lightImage = require('../../assets/images/rentwise_light.png');
  const darkImage = require('../../assets/images/rentwise_dark.png');

  const logoTranslateY = useRef(new Animated.Value(height / 10)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(450),
      Animated.parallel([
        Animated.timing(logoTranslateY, {
          toValue: 0,
          duration: 750,
          easing: Easing.out(Easing.exp),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 90,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 600,
          delay: 220,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [contentOpacity, logoScale, logoTranslateY]);

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: currentTheme.surface,
          paddingTop: insets.top + 20,
          paddingBottom: Math.max(insets.bottom, 24),
        },
      ]}
    >
      <Animated.View
        style={[
          styles.heroWrap,
          {
            transform: [{ translateY: logoTranslateY }, { scale: logoScale }],
          },
        ]}
      >
        <FastImage
          style={{ width: 230, height: 230 }}
          source={currentTheme.dark ? darkImage : lightImage}
          resizeMode={FastImage.resizeMode.contain}
        />
        <Animated.View style={[styles.taglineWrap, { opacity: contentOpacity }]}>
          <Text style={[styles.tagline, { color: currentTheme.textPrimary }]}>
            A considered place to call home.
          </Text>
          <Text style={[styles.subTagline, { color: currentTheme.textSecondary }]}>
            Rent Score · True Monthly Cost · Verified Listings
          </Text>
          <View style={styles.pillRow}>
            <BadgeTag
              label="0–100 Rent Score"
              tone="primary"
              icon={<MaterialCommunityIcons name="brain" size={12} color={currentTheme.primary} />}
            />
            <BadgeTag
              label="Zero Hidden Costs"
              tone="success"
              icon={<MaterialCommunityIcons name="shield-check" size={12} color={currentTheme.success} />}
            />
          </View>
        </Animated.View>
      </Animated.View>

      <Animated.View style={[styles.footer, { opacity: contentOpacity }]}>
        <CustomButton
          title="Get Started Free"
          onPressFunction={() => navigation.replace('register')}
        />
        <CustomButton
          title="Sign In with Phone OTP"
          variant="secondary"
          onPressFunction={() => navigation.replace('login')}
        />
        <CustomButton
          title="Continue With Google"
          variant="outline"
          onPressFunction={() => navigation.replace('onboarding')}
          icon={<Fontisto name="google" color={currentTheme.primary} size={18} />}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 22,
  },
  heroWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taglineWrap: {
    alignItems: 'center',
    marginTop: 8,
  },
  tagline: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    textAlign: 'center',
  },
  subTagline: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  footer: {
    gap: 12,
  },
});

export default SplashScreen;
