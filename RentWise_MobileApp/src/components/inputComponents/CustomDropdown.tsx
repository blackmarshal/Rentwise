import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import CustomLabelText from './CustomLabelText';
import { ThemeColors } from '../../styles/colors';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { FontFamily } from '../../styles/fonts';
const CustomDropdown = (props: any) => {
  // <CustomInput inputType={"Dropdown"}
  //   labelText={"Vaccine Name"}
  //   labelTextStyle={{ marginLeft: 15 }}
  //   data={dataDropDown}
  //   placeholder="Select Vaccine"
  //   value={null}
  //   onChange={item => {
  //     console.log(item);
  //   }}
  // />
  const currentTheme: ThemeColors = CurrentThemeProvider()
  const styles = getStyles(currentTheme);
  return (
    <View
      style={[
        styles.mainViewStyle,
        ...(props.mainViewStyle ? [props.mainViewStyle] : [])
      ]}>
      <CustomLabelText props={props} />
      <Dropdown
        style={[
          styles.dropdownStyle,
          ...(props.dropdownStyle ? [props.dropdownStyle] : [])
        ]}
        activeColor={currentTheme.background}
        itemContainerStyle={{ backgroundColor: currentTheme.background }}
        itemTextStyle={{ color: currentTheme.textPrimary, fontFamily: FontFamily.semiBold  }}
        selectedTextStyle={{ color: currentTheme.textPrimary, fontFamily: FontFamily.semiBold }}
        disable={props.disable ? props.disable : false}
        search={props.search ? props.search : null}
        selectedTextProps={props.selectedTextProps ? props.selectedTextProps : { numberOfLines: 1 }}
        data={props.data}
        labelField="label"
        valueField="value"
        placeholder={props.placeholder ? props.placeholder : ""}
        placeholderStyle={[
          { fontSize: 14, lineHeight: 21, fontWeight: '600', color: '#AFAFAF', marginLeft: 5 },
          ...(props.placeholderStyle ? [props.placeholderStyle] : [])
        ]}
        value={props.value ? props.value : props.data && props.data.length == 1 ? props.data[0] : null}
        onChange={item => {
          props.onChange ? props.onChange(item) : null
        }}
        dropdownPosition={props.dropdownPosition ? props.dropdownPosition : 'auto'}
      />
    </View>

  );
};

export const getStyles = (currentTheme: ThemeColors) => {
  return StyleSheet.create({
    mainViewStyle: {
      padding: 5,
      marginTop: '3%',
      borderRadius: 16,
      borderColor: currentTheme.border,
      borderWidth: 1.5,
      width: "100%",
      alignSelf: "center",
      overflow: "hidden",
      backgroundColor: currentTheme.background,
    },
    dropdownStyle: {
      width: '100%',
      height: 45,
      alignSelf: 'center',
      borderRadius: 10,
      paddingLeft: 8,
      paddingRight: 5,
      color: currentTheme.textPrimary,
      backgroundColor: currentTheme.background
    }
  })
};

export default CustomDropdown;
