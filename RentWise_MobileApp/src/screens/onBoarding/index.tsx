import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Text, TouchableOpacity, View } from 'react-native';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { OnboardingPreferences } from '../../types';
import { AnimatedProgressBar, CustomButton, ScreenContainer } from '../../components';
import { MotionTiming } from '../../utils/Animations';
import StepOne from './steps/stepOne/stepOne';
import StepTwo from './steps/stepTwo';
import StepThree from './steps/stepThree';
import StepFour from './steps/stepFour';
import * as onBoardingController from './onBoardingController';
import styles from './stylesheet';

const OnBoardingScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [preferences, setPreferences] = useState<OnboardingPreferences>(() =>
    onBoardingController.getPreferences()
  );
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const stepAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    stepAnim.setValue(0);
    Animated.timing(stepAnim, {
      toValue: 1,
      duration: MotionTiming.standard,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [currentStep, stepAnim]);

  const handleUpdatePreferences = (patch: Partial<OnboardingPreferences>) => {
    setPreferences(prev => ({ ...prev, ...patch }));
    onBoardingController.updatePreferences(patch);
  };

  const nextStep = async () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    } else {
      setSaving(true);
      try {
        await onBoardingController.updatePreferences(preferences);
      } finally {
        setSaving(false);
        navigation.replace('allSet');
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    } else {
      navigation.goBack();
    }
  };

  const renderSteps = () => {
    switch (currentStep) {
      case 1:
        return <StepOne preferences={preferences} onUpdatePreferences={handleUpdatePreferences} />;
      case 2:
        return <StepTwo preferences={preferences} onUpdatePreferences={handleUpdatePreferences} />;
      case 3:
        return <StepThree preferences={preferences} onUpdatePreferences={handleUpdatePreferences} />;
      case 4:
        return <StepFour preferences={preferences} onUpdatePreferences={handleUpdatePreferences} />;
      default:
        return null;
    }
  };

  return (
    <ScreenContainer
      scrollable
      surfaceBackground
      footer={
        <View style={styles.footerRow}>
          {currentStep > 1 ? (
            <TouchableOpacity
              onPress={prevStep}
              style={[
                styles.backBtn,
                { borderColor: currentTheme.border, backgroundColor: currentTheme.background },
              ]}
            >
              <Text style={[styles.backText, { color: currentTheme.textPrimary }]}>Back</Text>
            </TouchableOpacity>
          ) : null}
          <View style={{ flex: 1 }}>
            <CustomButton
              title={currentStep === 4 ? 'Finish & Find Homes' : 'Continue'}
              isLoading={saving}
              onPressFunction={nextStep}
            />
          </View>
        </View>
      }
    >
      <View style={styles.progressRow}>
        {[1, 2, 3, 4].map(step => (
          <View key={step} style={{ flex: 1 }}>
            <AnimatedProgressBar
              progress={currentStep >= step ? 1 : 0}
              height={6}
              color={currentTheme.primary}
              trackColor={currentTheme.border}
            />
          </View>
        ))}
      </View>

      <View style={styles.stepHeader}>
        <Text style={[styles.stepCounter, { color: currentTheme.textSecondary }]}>
          STEP {currentStep} OF 4
        </Text>
        <TouchableOpacity onPress={nextStep}>
          <Text style={[styles.skipText, { color: currentTheme.primary }]}>
            {currentStep === 4 ? 'Skip' : 'Skip step'}
          </Text>
        </TouchableOpacity>
      </View>

      <Animated.View
        style={{
          flex: 1,
          opacity: stepAnim,
          transform: [
            {
              translateX: stepAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            },
          ],
        }}
      >
        {renderSteps()}
      </Animated.View>
    </ScreenContainer>
  );
};

export default OnBoardingScreen;
