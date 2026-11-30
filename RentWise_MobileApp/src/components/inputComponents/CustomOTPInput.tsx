import React, { useState, useEffect, useCallback } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import * as Validations from '../../utils/Validations'
const CustomOTPInput = (props:any) => {
  const styles = getStyles();
  // <CustomOTPInput numberOfInputs={7} onComplete={handleOtpComplete} />
  const [otpValues, setOtpValues] = useState(Array(props.numberOfInputs).fill(''));
  const [isOtpValueError, setIsOtpValueError] = useState(Array(props.numberOfInputs).fill(false));

  const refs = Array(props.numberOfInputs).fill(0).map(() => React.createRef());

  const handleInputChange = useCallback((index:any, value:any) => {
    const updatedValues = [...otpValues];
    updatedValues[index] = value;
    setOtpValues(updatedValues);
    props.onChange ? props.onChange(updatedValues.join('')) : null
    // Check if all fields are filled
    if (updatedValues.every(val => val !== '')) {
      props.onComplete ? props.onComplete(updatedValues.join('')) : null
    } else if (value !== '' && index < props.numberOfInputs - 1) {
      // Focus on the next input field if a value is entered
      refs[index + 1]?.current?.focus();
    }
    if (props.validation) {
      if (props.validation.validationType == "Number") {
        isOtpValueError[index] = false
        if (Validations.checkNumber({ value: value })) {
          isOtpValueError[index] = true
        }
      }
    }
  }, [otpValues, props]);

  const handleInputKeyPress = useCallback((index:any, key:any) => {
    if (key === 'Backspace' && otpValues[index] === '') {
      // Move to the previous input field if Backspace is pressed on an empty field
      if (index > 0) {
        const updatedValues = [...otpValues];
        updatedValues[index - 1] = '';
        setOtpValues(updatedValues);
        props.onChange ? props.onChange(updatedValues.join('')) : null
        // Focus on the previous input field
        refs[index - 1]?.current?.focus();
      }
    }
  }, [otpValues]);

  useEffect(() => {
    // Focus on the first input field when the component mounts
    refs[0]?.current?.focus();
  }, []);

  return (
    <View style={[
      styles.container,
      ...(props.mainViewStyle ? [props.mainViewStyle] : []),
      ]}>
      {otpValues.map((value, index) => (
        <TextInput
          key={index}
          ref={refs[index]}
          style={
            [styles.input, 
              { borderColor: isOtpValueError[index] ? "red" : '#D9D9D9' },
              ...(props.style ? [props.style] : []),
            ]}
          value={value}
          onChangeText={(text) => handleInputChange(index, text)}
          onKeyPress={({ nativeEvent: { key } }) => {
            handleInputKeyPress(index, key)
          }}
          maxLength={1}
          keyboardType="numeric"
        />
      ))}
    </View>
  );
};

export const getStyles = () => {

  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: '60%',
      alignSelf: 'center',
      marginTop: '10%',
      marginBottom: '5%'
    },
    input: {
      width: 45,
      height: 52,
      borderWidth: 1,
      borderColor: '#D9D9D9',
      textAlign: 'center',
      borderRadius: 12,
      fontSize: 18,
      color: '#000000',
    },
  })
};

export default CustomOTPInput;
