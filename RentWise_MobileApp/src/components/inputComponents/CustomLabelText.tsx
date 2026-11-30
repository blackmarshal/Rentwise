import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
const CustomLabelText = ({ props }: { props: any }) => {
  const currentTheme = CurrentThemeProvider()
  const styles = getStyles(currentTheme);
  return (
    <View
      style={[
        styles.mainViewStyle,
        ...(props.mainViewStyleCustomLabelText ? [props.mainViewStyleCustomLabelText] : []), // Add style from the first method
        ...(props.mainViewStyleCustomLabelText ? [props.mainViewStyleCustomLabelText] : []), // Add style from the second method
      ]}>
      {props.labelText && (
        <View
          style={[
            styles.labelTextViewStyle,
            ...(props.labelTextViewStyle ? [props.labelTextViewStyle] : []), // Add style from the first method
            ...(props.labelTextViewStyle ? [props.labelTextViewStyle] : []), // Add style from the second method
          ]}>
          <Text
            style={[
              styles.labelText,
              ...(props.labelTextStyle ? [props.labelTextStyle] : []), // Add style from the first method
              ...(props.labelTextStyle ? [props.labelTextStyle] : []), // Add style from the second method
            ]}>
            {props.labelText}
          </Text>
          {props.isMandetory && (
            <Text style={{ color: 'red', marginLeft: 5, fontSize: 15 }}>*</Text>
          )}
        </View>
      )}
    </View>
  );
};

export const getStyles = (currentTheme: ThemeColors) => {

  return StyleSheet.create({
    mainViewStyle: {
      paddingLeft: 0,
      marginLeft: 5,
      justifyContent: 'center',
    },
    labelTextViewStyle: {
      flexDirection: 'row',
      paddingLeft: 2,
      paddingBottom: 0,
      alignItems: 'center',
    },
    labelText: {
      fontFamily: FontFamily.bold,
      fontSize: 14,
      lineHeight: 21,
      color: currentTheme.textSecondary,
    },
  })
}

export default CustomLabelText;
