import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Easing, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import Fontisto from 'react-native-vector-icons/Fontisto';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { BadgeTag, CustomButton } from '../../components';
import * as splashController from './splashController';
import styles from './stylesheet';

const { height } = Dimensions.get('screen');

const SplashScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const insets = useSafeAreaInsets();
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const lightImage = require('../../assets/images/rentwise_light.png');
  const darkImage = require('../../assets/images/rentwise_dark.png');

  const logoTranslateY = useRef(new Animated.Value(height / 10)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(350),
      Animated.parallel([
        Animated.timing(logoTranslateY, {
          toValue: 0,
          duration: 700,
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
          duration: 550,
          delay: 180,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [contentOpacity, logoScale, logoTranslateY]);

  useEffect(() => {
    let active = true;
    splashController
      .checkLogin()
      .then(res => {
        if (!active) return;
        setIsAuthenticated(res.isAuthenticated);
        setIsBootstrapping(false);
      })
      .catch(() => {
        if (active) setIsBootstrapping(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isBootstrapping && isAuthenticated) {
      const timer = setTimeout(() => {
        navigation.reset({
          index: 0,
          routes: [{ name: 'mainTabs' }],
        });
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, isBootstrapping, navigation]);

  const handleGoogle = async () => {
    setErrorMsg(null);
    setGoogleLoading(true);
    try {
      await splashController.signInWithGoogle();
      navigation.reset({
        index: 0,
        routes: [{ name: 'onboarding' }],
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to sign in right now. You can continue offline or retry.');
    } finally {
      setGoogleLoading(false);
    }
  };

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
          {isBootstrapping ? (
            <View style={styles.bootRow}>
              <ActivityIndicator size="small" color={currentTheme.primary} />
              <Text style={[styles.bootText, { color: currentTheme.textSecondary }]}>
                Checking session...
              </Text>
            </View>
          ) : null}
        </Animated.View>
      </Animated.View>

      {errorMsg ? (
        <View style={[styles.errorBox, { backgroundColor: currentTheme.errorSoft }]}>
          <Text style={[styles.errorText, { color: currentTheme.error }]}>{errorMsg}</Text>
        </View>
      ) : null}

      {!isBootstrapping && !isAuthenticated ? (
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
            isLoading={googleLoading}
            onPressFunction={handleGoogle}
            icon={<Fontisto name="google" color={currentTheme.primary} size={18} />}
          />
        </Animated.View>
      ) : null}
    </View>
  );
};

export default SplashScreen;
