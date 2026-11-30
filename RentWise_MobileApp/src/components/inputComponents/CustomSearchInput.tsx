import React, { useState } from 'react';
import {
  TextInput,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';

const CustomSearchInput = (props: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const styles = getStyles(currentTheme);

  const [textInputValue, setTextInputValue] = useState('');
  const [isFocus, setIsFocus] = useState(false);

  const showCancel =
    (isFocus && props.isCancelButtonVisible) || props.isCancelButtonVisibleWithoutFocus;

  return (
    <View style={[styles.primaryView, ...(props.primaryView ? [props.primaryView] : [])]}>
      <View
        style={[
          styles.mainView,
          isFocus && { borderColor: currentTheme.primary, borderWidth: 1.5 },
          ...(props.viewStyle ? [props.viewStyle] : []),
          { flex: 1 },
        ]}
      >
        <Feather name="search" size={18} color={currentTheme.textSecondary} style={styles.searchIconStyle} />
        <TextInput
          style={[styles.TextInputStyle, ...(props.style ? [props.style] : [])]}
          autoFocus={props.autoFocus}
          onFocus={() => {
            if (props.onFocus) props.onFocus();
            setIsFocus(true);
          }}
          onBlur={() => {
            if (props.onBlur) props.onBlur();
            setIsFocus(false);
          }}
          value={props.value !== undefined ? props.value : textInputValue}
          onChangeText={text => {
            setTextInputValue(text);
            if (props.onChangeText) props.onChangeText(text);
          }}
          placeholder={props.placeholder !== undefined ? props.placeholder : 'Search area, landmark, metro...'}
          placeholderTextColor={
            props.placeholderTextColor !== undefined
              ? props.placeholderTextColor
              : currentTheme.textSecondary
          }
          returnKeyType="search"
        />
        {props.isFilterIconVisible ? (
          <TouchableOpacity
            onPress={() => (props.onFilterPress ? props.onFilterPress() : null)}
            style={styles.filterBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather name="sliders" size={18} color={currentTheme.primary} />
          </TouchableOpacity>
        ) : null}
      </View>

      {showCancel ? (
        <TouchableOpacity
          style={[
            styles.cancelButtonStyle,
            ...(props.cancelButtonStyle ? [props.cancelButtonStyle] : []),
          ]}
          onPress={() => {
            props.CancelButtonPressed ? props.CancelButtonPressed() : null;
            Keyboard.dismiss();
          }}
        >
          <Text style={[styles.cancelText, { color: currentTheme.primary }]}>Cancel</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

export const getStyles = (currentTheme: ThemeColors) =>
  StyleSheet.create({
    primaryView: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      width: '100%',
    },
    mainView: {
      borderWidth: 1,
      borderColor: currentTheme.border,
      backgroundColor: currentTheme.surface,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 16,
      height: 50,
      paddingHorizontal: 14,
    },
    TextInputStyle: {
      flex: 1,
      paddingLeft: 10,
      fontSize: 15,
      fontFamily: FontFamily.medium,
      color: currentTheme.textPrimary,
    },
    searchIconStyle: {
      marginRight: 2,
    },
    filterBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: currentTheme.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelButtonStyle: {
      paddingHorizontal: 6,
      justifyContent: 'center',
      alignItems: 'center',
    },
    cancelText: {
      fontFamily: FontFamily.semiBold,
      fontSize: 14,
    },
  });

export default CustomSearchInput;
