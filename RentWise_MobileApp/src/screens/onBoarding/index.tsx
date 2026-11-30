import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { AnimatedProgressBar, CustomButton, ScreenContainer } from '../../components';
import { MotionTiming } from '../../utils/Animations';
import StepOne from './steps/stepOne/stepOne';
import StepTwo from './steps/stepTwo';
import StepThree from './steps/stepThree';
import StepFour from './steps/stepFour';

const OnBoardingScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [currentStep, setCurrentStep] = useState(1);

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

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    } else {
      navigation.replace('allSet');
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
        return <StepOne />;
      case 2:
        return <StepTwo />;
      case 3:
        return <StepThree />;
      case 4:
        return <StepFour />;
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

const styles = StyleSheet.create({
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
    marginBottom: 14,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  stepCounter: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    letterSpacing: 0.6,
  },
  skipText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    height: 54,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
});

export default OnBoardingScreen;
