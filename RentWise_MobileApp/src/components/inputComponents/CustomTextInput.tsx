import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import * as Validations from '../../utils/Validations';
import CustomLabelText from './CustomLabelText';
import Icon from 'react-native-vector-icons/MaterialIcons'; // Import vector icons
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';

const CustomTextInput = (props: any) => {
    const currentTheme = CurrentThemeProvider();
    const styles = getStyles(currentTheme);
    const [textVal, setTextVal] = useState('');
    const [isFocus, setIsFocus] = useState(false);
    const [showErrorTooltip, setShowErrorTooltip] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [errorText, setErrorText] = useState(props.errorText);

    useEffect(() => {
        if (errorText && errorText !== "") {
            props.isValid ? props.isValid(false) : null;
        } else {
            props.isValid ? props.isValid(true) : null;
        }
    }, [errorText]);

    const onChangeText = (text: any) => {
        setTextVal(text);
        props.onChangeText ? props.onChangeText(text) : null;

        if (props.validation) {
            props.validation.value = text;
            setErrorText("");

            if (props.validation.validationType === "StringOnly" && Validations.checkForOnlyAlphabets(props.validation)) {
                setErrorTextMessage(Validations.checkForOnlyAlphabetsErrorMessage);
            } else if (props.validation.validationType === "MobileNumber" && Validations.checkMobileNumber(props.validation)) {
                setErrorTextMessage(Validations.checkMobileNumberErrorMessage);
            } else if (props.validation.validationType === "Email" && Validations.checkEmailAddress(props.validation)) {
                setErrorTextMessage(Validations.checkEmailAddressErrorMessage);
            } else if (text.trim() && props.validation.validationType === "NumberOnly" && Validations.checkNumber(props.validation)) {
                setErrorTextMessage(Validations.checkNumberErrorMessage);
            } else if (props.validation.validationType === "Alphanumeric" && Validations.checkAlphanumeric(props.validation)) {
                setErrorTextMessage(Validations.checkAlphanumericErrorMessage);
            } else if (props.validation.validationType === "Double" && Validations.checkDouble(props.validation)) {
                setErrorTextMessage(Validations.checkDoubleErrorMessage);
            } else if (props.validation.validationType === "AlphanumericWithSpace" && Validations.checkAlphanumericWithSpace(props.validation)) {
                setErrorTextMessage(Validations.checkAlphanumericErrorMessage);
            } else if (props.validation.validationType === "DecimalAnsAlphabets" && Validations.checkDoubleAndCharacter(props.validation)) {
                setErrorTextMessage(Validations.checkDoubleAndCharacterErrorMessage);
            } else if (props.validation.validationType === "Password" && Validations.checkPassword(props.validation)) {
                setErrorTextMessage(Validations.checkPasswordErrorMessage);
            }
        }
    };

    const setErrorTextMessage = (errorTextMessage: any) => {
        setErrorText(props.validation.validationMessage ? props.validation.validationMessage : errorTextMessage);
    };

    const onFocusChange = (value: any) => {
        // if (isFocus !== value) {
        //     setIsFocus(value);
        // }
        if (value) {
            props.onFocus && props.onFocus();
        } else {
            props.onBlur && props.onBlur();
        }
    };

    const showError = () => {
        setShowErrorTooltip(true);
        // Hide error tooltip after 5 seconds
        setTimeout(() => {
            setShowErrorTooltip(false);
        }, 5000);
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <View style={[
            styles.mainViewStyle,
            errorText ? styles.textInputError : isFocus ? styles.textInputFocus : styles.textInputBlur,
            ...(props.mainViewStyle ? [props.mainViewStyle] : []),
        ]}>
            {/* Fixed: Pass specific props to CustomLabelText */}
            {props.labelText && (
                <CustomLabelText
                    props={props}
                />
            )}

            <View style={[
                styles.textInputViewStyle,
                ...(props.TextInputViewStyle ? [props.TextInputViewStyle] : []),
            ]}>
                {props.PhoneEnabled &&
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", alignSelf: "center", marginLeft: 5 }}>
                        <Dropdown
                            style={[styles.dropdown]}
                            disable={(props.countryCode && props.countryCode.length > 1) && props.isDropdownDisable !== true ? false : true}
                            itemContainerStyle={{ backgroundColor: currentTheme.surface }}
                            placeholderStyle={styles.placeholderStyle}
                            iconStyle={{}}
                            selectedTextStyle={[styles.selectedTextStyle, {}]}
                            itemTextStyle={{ color: currentTheme.textPrimary, fontSize: 16, fontFamily: FontFamily.semiBold }}
                            data={props.countryCode ? props.countryCode : [{ id: 1, label: "+1", value: "1" }]}
                            maxHeight={300}
                            labelField="label"
                            valueField="label"
                            renderLeftIcon={() => (
                                <View style={{ alignItems: 'center', marginLeft: 5, marginRight: 5 }}>
                                    {props.countryCodeValue ? props.countryCodeValue.icon : props.countryCode && props.countryCode.length !== 0 ? props.countryCode[0].icon : ''}
                                </View>
                            )}
                            renderItem={(item) => (
                                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                                    {item.icon &&
                                        <>
                                            {item.icon}
                                        </>
                                    }
                                    <Text style={{ color: currentTheme.textPrimary, fontSize: 14, padding: 10, backgroundColor: currentTheme.surface }}>
                                        {item.label}
                                    </Text>
                                </View>
                            )}
                            value={props.countryCodeValue ? props.countryCodeValue.label : props.countryCode && props.countryCode.length !== 0 ? props.countryCode[0] : { id: 1, label: "Default", value: "1" }}
                            onChange={item => {
                                props.countryCodeValueChange ? props.countryCodeValueChange(item) : null;
                            }}
                        />
                    </View>
                }

                {props.customLeftImage && (
                    <View style={[{ width: '8%', alignItems: 'flex-end', alignSelf: 'center' }]}>
                        <TouchableOpacity onPress={() => props.customImageClicked ? props.customImageClicked() : null}>
                            {props.customLeftImage}
                        </TouchableOpacity>
                    </View>
                )}

                <TextInput
                    ref={props?.ref}
                    style={[
                        styles.TextInputStyle,
                        { paddingLeft: props.customLeftImage ? 10 : 10 },
                        { width: props.PhoneEnabled ? '75%' : '65%' },
                        ...(props.style ? [props.style] : []),
                        { lineHeight: 18 }
                    ]}
                    autoCapitalize={props.autoCapitalize ? props.autoCapitalize : "none"}
                    keyboardType={props.keyboardType ? props.keyboardType : props?.PhoneEnabled ? 'phone-pad' : 'default'}
                    autoFocus={props.autoFocus}
                    autoCorrect={props.autoCorrect}
                    multiline={props?.multiline}
                    autoComplete={props.autoComplete}
                    returnKeyType={props.returnKeyType}
                    textContentType={props.textContentType}
                    onFocus={() => onFocusChange(true)}
                    onBlur={() => onFocusChange(false)}
                    textAlign={props.textAlign ? props.textAlign : 'left'}
                    value={props.value !== undefined ? props.value : textVal}
                    onChangeText={(text) => { onChangeText(text); }}
                    placeholder={props.placeholder ? props.placeholder : ""}
                    placeholderTextColor={props.placeholderTextColor ? props.placeholderTextColor : currentTheme.textSecondary}
                    secureTextEntry={props.secureTextEntry ? props.secureTextEntry && !showPassword : false}
                    editable={props.editable !== undefined ? props.editable : true}
                    onPress={() => { props.onPress ? props.onPress() : null; }}
                    blurOnSubmit={false}
                />

                {props.secureTextEntry && !props.customImage && (
                    <View style={styles.iconContainer}>
                        <TouchableOpacity onPress={togglePasswordVisibility}>
                            {/* Replaced SVG with vector icon */}
                            <Icon
                                name={showPassword ? "visibility" : "visibility-off"}
                                size={24}
                                color="#666"
                            />
                        </TouchableOpacity>
                    </View>
                )}

                {props.customImage && !props.secureTextEntry && (
                    <View style={styles.iconContainer}>
                        <TouchableOpacity onPress={() => props.customImageClicked ? props.customImageClicked() : null}>
                            {props.customImage}
                        </TouchableOpacity>
                    </View>
                )}

                {errorText &&
                    <>
                        <TouchableOpacity style={styles.iconContainer} onPress={() => showError()}>
                            {/* Replaced SVG with vector icon */}
                            <Icon name="error-outline" size={24} color="red" />
                        </TouchableOpacity>
                        {showErrorTooltip && (
                            <View style={[styles.tooltipMainContainer, { top: props?.validation?.isErrorShowOnInput ? 20 : 35 }]}>
                                {props?.validation?.isErrorShowOnInput ?
                                    <></>
                                    :
                                    <Icon name="arrow-drop-up" size={24} color="red" />
                                }
                                <View style={styles.tooltipContainer}>
                                    <Text style={styles.tooltipText}>{errorText || ''}</Text>
                                </View>
                            </View>
                        )}
                    </>
                }
            </View>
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
            width:"100%",
            alignSelf:"center",
            overflow:"hidden",
            backgroundColor: currentTheme.background,
        },
        TextInputStyle: {
            paddingLeft: 10,
            width: '65%',
            fontSize: 14,
            lineHeight: 21,
            fontWeight: '500',
            color: currentTheme.textPrimary,
            fontFamily: FontFamily.semiBold
        },
        // Add these to your existing CustomInput getStyles function
        textInputViewStyle: {
            flexDirection: 'row',
            backgroundColor: currentTheme.background,
            height: 40
        },
        textInputFocus: {
            borderColor: currentTheme.primary,
            borderWidth: 2,
            backgroundColor: currentTheme.background,
            shadowColor: currentTheme.primary,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 2,
        },
        textInputBlur: {
            borderColor: currentTheme.border,
            borderWidth: 1.5,
            backgroundColor: currentTheme.background,
        },
        textInputError: {
            borderColor: "#FF3B30",
            borderWidth: 2,
            backgroundColor: currentTheme.background,
            shadowColor: "#FF3B30",
            shadowOpacity: 0.1,
            shadowRadius: 8,
            shadowOffset: {
                height: 2,
                width: 0,
            },
        },
        TiconContainer: {
            position: 'absolute',
            right: 10,
            alignSelf: 'center',
        },
        iconContainer: {
            position: 'absolute',
            right: 10,
            alignSelf: 'center',
        },
        errorIcon: {
            color: 'red',
        },
        errorArrowIcon: {
            color: 'red',
        },
        tooltipContainer: {
            backgroundColor: 'red',
            padding: 5,
            flexDirection: 'row',
            borderRadius: 5,
            paddingTop: 0,
            marginTop: -8
        },
        tooltipMainContainer: {
            position: 'absolute',
            top: 30,
            right: 10,
            borderRadius: 5,
            zIndex: 2,
            maxWidth: '90%',
            alignItems: 'flex-end',
            height: '100%',
            marginTop: -10
        },
        tooltipText: {
            color: 'white',
        },
        dropdown: {
            height: 50,
            width: 90
        },
        placeholderStyle: {
            fontSize: 14,
            color: '#919191',
        },
        selectedTextStyle: {
            fontSize: 14,
            color: currentTheme.textPrimary,
            textAlign: 'center',
            flexDirection: 'row',
            alignSelf: 'center',
            fontFamily: FontFamily.semiBold,
        },
        iconStyle: {
            width: 20,
            height: 20,
        },
    });
};

export default CustomTextInput;