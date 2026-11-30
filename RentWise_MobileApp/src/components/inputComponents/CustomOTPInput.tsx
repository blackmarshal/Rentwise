import React, { useState, useEffect, useCallback } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import * as Validations from '../../utils/Validations';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';

const CustomOTPInput = (props: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const styles = getStyles(currentTheme);
  const count = props.numberOfInputs || 6;

  const [otpValues, setOtpValues] = useState<string[]>(Array(count).fill(''));
  const [isOtpValueError, setIsOtpValueError] = useState<boolean[]>(Array(count).fill(false));
  const [focusedIndex, setFocusedIndex] = useState<number>(0);

  const refs = Array(count)
    .fill(0)
    .map(() => React.createRef<TextInput>());

  useEffect(() => {
    if (typeof props.value === 'string') {
      const next = Array(count)
        .fill('')
        .map((_, idx) => props.value[idx] || '');
      setOtpValues(next);
    }
  }, [count, props.value]);

  const handleInputChange = useCallback(
    (index: number, value: string) => {
      const clean = value.replace(/[^0-9]/g, '');
      const updatedValues = [...otpValues];
      updatedValues[index] = clean.slice(-1);
      setOtpValues(updatedValues);
      props.onChange ? props.onChange(updatedValues.join('')) : null;

      if (updatedValues.every(val => val !== '')) {
        props.onComplete ? props.onComplete(updatedValues.join('')) : null;
      } else if (clean !== '' && index < count - 1) {
        refs[index + 1]?.current?.focus();
      }
      if (props.validation?.validationType === 'Number') {
        const nextErr = [...isOtpValueError];
        nextErr[index] = clean !== '' && Validations.checkNumber({ value: clean });
        setIsOtpValueError(nextErr);
      }
    },
    [count, isOtpValueError, otpValues, props, refs]
  );

  const handleInputKeyPress = useCallback(
    (index: number, key: string) => {
      if (key === 'Backspace' && otpValues[index] === '' && index > 0) {
        const updatedValues = [...otpValues];
        updatedValues[index - 1] = '';
        setOtpValues(updatedValues);
        props.onChange ? props.onChange(updatedValues.join('')) : null;
        refs[index - 1]?.current?.focus();
      }
    },
    [otpValues, props, refs]
  );

  useEffect(() => {
    refs[0]?.current?.focus();
  }, []);

  return (
    <View style={[styles.container, ...(props.mainViewStyle ? [props.mainViewStyle] : [])]}>
      {otpValues.map((value, index) => {
        const isFilled = value !== '';
        const isFocused = focusedIndex === index;
        return (
          <TextInput
            key={index}
            ref={refs[index]}
            style={[
              styles.input,
              {
                borderColor: isOtpValueError[index]
                  ? currentTheme.error
                  : isFilled || isFocused
                  ? currentTheme.primary
                  : currentTheme.border,
                backgroundColor: isFilled ? currentTheme.primarySoft : currentTheme.surface,
              },
              ...(props.style ? [props.style] : []),
            ]}
            value={value}
            onFocus={() => setFocusedIndex(index)}
            onChangeText={text => handleInputChange(index, text)}
            onKeyPress={({ nativeEvent: { key } }) => handleInputKeyPress(index, key)}
            maxLength={1}
            keyboardType="numeric"
            placeholder="–"
            placeholderTextColor={currentTheme.textSecondary}
          />
        );
      })}
    </View>
  );
};

export const getStyles = (currentTheme: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '100%',
      alignSelf: 'center',
      marginVertical: 16,
      gap: 8,
    },
    input: {
      flex: 1,
      height: 58,
      borderWidth: 1.5,
      textAlign: 'center',
      borderRadius: 14,
      fontSize: 20,
      fontFamily: FontFamily.bold,
      color: currentTheme.textPrimary,
    },
  });

export default CustomOTPInput;
