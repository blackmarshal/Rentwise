import React, { useState } from 'react';
import {
  TextInput,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import SVGSearch from '../../assets/icons/SearchIcon.svg';
import SVGFilter from '../../assets/icons/Filter.svg';
const CustomSearchInput = (props:any) => {
  const styles = getStyles();

  const [textInputValue, setTextInputValue] = useState("");
  const [isFoucs, setIsFoucs] = useState(false);
  var searchFocusStyle = {};
  var searchFocusViewStyle = {};
  if ((isFoucs && props.isCancelButtonVisible || props.isCancelButtonVisibleWithoutFocus)) {
    searchFocusStyle = {};
    searchFocusViewStyle = { width: '80%' };
  } else {
    searchFocusStyle = {
      paddingLeft: props.isSearchFocusStyle == false ? '5%' : '35%',
    };
    searchFocusViewStyle = {
      width: props.viewStyle && props.viewStyle.width ? props.viewStyle && props.viewStyle.width : '100%',
    };
  }

  return (
    <View
      style={[
        styles.primaryView,
        ...(props.primaryView ? [props.primaryView] : []), // Add style from the first method
      ]}>
      <View
        style={[
          styles.mainView,
          ...(props.viewStyle ? [props.viewStyle] : []), // Add style from the first method
          ...(props.viewStyle ? [props.viewStyle] : []), // Add style from the second method
          searchFocusViewStyle
        ]}>
        <View
          style={[{ flexDirection: 'row', alignItems: 'center', width: '90%' }]}>
          <SVGSearch style={styles.searchIconStyle} />
          <TextInput
            style={[
              styles.TextInputStyle,
              ...(props.style ? [props.style] : []), // Add style from the first method
              ...(props.style ? [props.style] : []), // Add style from the second method
            ]}
            autoFocus={props.autoFocus}
            onFocus={() => {
              if (props.onFocus) props.onFocus();
              setIsFoucs(true);
            }}
            onBlur={() => {
              props.onBlur, setIsFoucs(false);
            }}
            value={props.value != undefined ? props.value : textInputValue}
            onChangeText={(text) => {
              setTextInputValue(text)
              props.onChangeText
                ? props.onChangeText(text)
                : console.log('onChangeText');
            }}
            placeholder={
              props.placeholder != undefined
                ? props.placeholder
                : "Search"
            }
            placeholderTextColor={
              props.placeholderTextColor != undefined
                ? props.placeholderTextColor
                : '#3C3C4399'
            }
          />
        </View>
      </View>
      {(isFoucs && props.isCancelButtonVisible) || props.isCancelButtonVisibleWithoutFocus ? (
        <TouchableOpacity
          style={[styles.cancelButtonStyle,
          ...(props.cancelButtonStyle ? [props.cancelButtonStyle] : []),
          ...(props.cancelButtonStyle ? [props.cancelButtonStyle] : []),]}
          onPress={() => {
            props.CancelButtonPressed ? props.CancelButtonPressed() : null
            Keyboard.dismiss()
          }}>
          <Text
            style={{
              color: '#007AFF',
              fontSize: 16,
              width: '100%',
              textAlign: 'center',
            }}>
            Cancel
          </Text>
        </TouchableOpacity>
      ) :
        props.isFilterIconVisible == true ? (
          <SVGFilter style={styles.fliterButtonStyle} />
        ) : null}
    </View>
  );
};

export const getStyles = () => {

  return StyleSheet.create({
    primaryView: {
      flexDirection: "row",
      alignSelf: 'center',
      marginTop: 10
    },
    mainView: {
      borderWidth: 1,
      borderColor: '#DDDDDD',
      width: '85%',
      backgroundColor: '#FFFFFF',
      flexDirection: 'row',
      borderRadius: 10,
      height: 50,
    },
    TextInputStyle: {
      paddingLeft: 10,
      width: '90%',
      fontSize: 18,
      lineHeight: 21,
      fontWeight: '400',
      color: '#898989',
      paddingBottom: 8
    },
    fliterButtonStyle: {
      color: 'blue',
      alignContent: 'flex-end',
      alignSelf: 'center',
    },
    searchIconStyle: {
      color: "#3C3C4399",
      margin: '3%',
      marginRight: 0
    },
    cancelButtonStyle: {
      width: '20%',
      backgroundColor: 'transparent',
      justifyContent: 'center',
      alignItems: "center",
      alignSelf: "center"
    }
  })
}

export default CustomSearchInput;
