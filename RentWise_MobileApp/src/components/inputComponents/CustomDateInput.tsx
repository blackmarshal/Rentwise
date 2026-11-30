import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import SVGErrorOutline from '../../assets/icons/ErrorOutline.svg';
import SVGArrowDropUp from '../../assets/icons/ArrowDropUp.svg';
import SVGCalendar from '../../assets/icons/Calendar.svg';
import CustomLabelText from './CustomLabelText';
import SVGClock from '../../assets/icons/Clock.svg'
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { convertDateFormatWise } from '../../utils/Utils';
import moment from 'moment';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
const CustomDateInput = (props: any) => {
    const currentTheme: ThemeColors = CurrentThemeProvider();
    const styles = getStyles(currentTheme);
    const [textVal, setTextVal] = useState(props.value ? props.value : "");
    const [showErrorTooltip, setShowErrorTooltip] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [errorText, setErrorText] = useState(props.errorText ? props.errorText : "");
    const [isDateTimePickerVisible, setIsDateTimePickerVisible] = useState(false)
    useEffect(() => {
        setTextVal(props.value ? props.value : "")
    }, [props.value])
    const showError = () => {
        setShowErrorTooltip(true);

        // Hide error tooltip after 5 seconds
        setTimeout(() => {
            setShowErrorTooltip(false);
        }, 5000);
    }
    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };
    return (
        <View
            style={[
                styles.mainViewStyle,
                ...(props.mainViewStyle ? [props.mainViewStyle] : []), // Add style from the first method
                ...(props.mainViewStyle ? [props.mainViewStyle] : []), // Add style from the second method
            ]}>
            <CustomLabelText props={props} />
            <Pressable disabled={props.disabled ? props.disabled : false} onPress={() => setIsDateTimePickerVisible(true)} style={[styles.textInputStyle, errorText != "" ? styles.textInputError : styles.textInputFocus,
            ...(props.TextInputViewStyle ? [props.TextInputViewStyle] : []),
            ...(props.TextInputViewStyle ? [props.TextInputViewStyle] : []),
            ]}>
                {props.dateImageLeft && (
                    <View style={styles.dateIconContainer}>
                        <SVGCalendar />
                    </View>
                )}
                <Text
                    style={[
                        styles.TextInputStyle,
                        (textVal == "Select Date Of Birth" || textVal == "x x" || textVal == "Select schedule date time") ?
                            {
                                fontSize: 14,
                                lineHeight: 21,
                                fontWeight: '500',
                                color: "#adb5bd"
                            }
                            : null,
                        ...(props.style ? [props.style] : []), // Add style from the first method
                        ...(props.style ? [props.style] : []), // Add style from the second method
                        { lineHeight: 18 }
                    ]}>
                    {textVal}
                </Text>
                {props.dateImageRight && (
                    <View style={[styles.dateIconContainer, { paddingRight: 10, paddingLeft: 0, flex: 1, alignItems: 'flex-end' }]}>
                        <SVGCalendar />
                    </View>
                )}
                {props.timeImageRight && (
                    <View style={[styles.dateIconContainer, { paddingRight: 10, paddingLeft: 0, flex: 1, alignItems: 'flex-end' }]}>
                        <SVGClock />
                    </View>
                )}
                {errorText != "" &&
                    <>
                        <View style={styles.iconContainer}>
                            <TouchableOpacity onPress={() => showError()}>
                                {/* <AntDesign name='caretleft' size={25} style={styles.errorIcon} /> */}
                                <SVGErrorOutline style={styles.errorIcon} />
                            </TouchableOpacity>
                        </View>
                        {showErrorTooltip && (
                            <View style={styles.tooltipMainContainer}>
                                <SVGArrowDropUp style={styles.errorArrowIcon} />
                                <View style={styles.tooltipContainer}>
                                    <Text style={styles.tooltipText}>{errorText || ''}</Text>
                                </View>
                            </View>
                        )}
                    </>
                }
            </Pressable>
            <DateTimePickerModal
                isVisible={isDateTimePickerVisible}
                mode={props.mode ? props.mode : "date"}
                maximumDate={props.maximumDate ? props.maximumDate : null}
                onConfirm={(date) => {
                    const formattedDate = moment(date).format('YYYY-MM-DD HH:mm:ss');
                    setIsDateTimePickerVisible(false)
                    if (props.mode === "time") {
                        const selectedTime = convertDateFormatWise({ date: formattedDate, format: "hh:mm A" })
                        setTextVal(selectedTime)
                        props.onChange ? props.onChange(selectedTime) : null
                    } else {
                        const selectedDate = convertDateFormatWise({ date: formattedDate })
                        setTextVal(selectedDate)
                        props.onChange ? props.onChange(selectedDate) : null
                    }
                    props.selectedDate ? props.selectedDate(formattedDate) : null
                }}
                onCancel={() => setIsDateTimePickerVisible(false)}
            />
        </View >
    );
};

export const getStyles = (currentTheme: ThemeColors) => {

    return StyleSheet.create({
        mainViewStyle: {
            padding: 4,
            marginTop: '3%'
        },
        TextInputStyle: {
            paddingLeft: 10,
            width: '85%',
            fontSize: 14,
            lineHeight: 21,
            fontWeight: '500',
            color: currentTheme.textPrimary,
            alignSelf: 'center'
        },
        textInputStyle: {
            flexDirection: 'row',
            borderRadius: 16,
            borderColor: currentTheme.border,
            borderWidth: 1.5,
            height: 52,
            backgroundColor: currentTheme.background,
        },
        textInputFocus: {
            // shadowColor: '#04BADE',
            // shadowOpacity: 0.2,
            // shadowRadius: 2,
            // shadowOffset: {
            //     height: 1,
            //     width: 1,
            // },
        },
        textInputError: {
            borderColor: "red",
            shadowColor: 'red',
            shadowOpacity: 0.2,
            shadowRadius: 2,
            shadowOffset: {
                height: 1,
                width: 1,
            },
        },
        iconContainer: {
            paddingRight: 10,
            alignSelf: 'center',
        },
        dateIconContainer: {
            paddingLeft: 10,
            alignSelf: 'center',
        },
        errorIcon: {
            color: 'red',
        },
        errorArrowIcon: {
            color: 'red',
            // marginLeft: '88%',
            height: 15,
        },
        tooltipContainer: {
            backgroundColor: 'red',
            padding: 5,
            flexDirection: 'row',
            borderRadius: 5
        },
        tooltipMainContainer: {
            position: 'absolute',
            top: 30, // Adjust the top position as needed
            right: 8,
            borderRadius: 5,
            zIndex: 2,
            maxWidth: '80%',
            alignItems: 'flex-end',
            height: '100%'
        },
        tooltipText: {
            color: 'white',
        },
        dropdown: {
            height: 50,
            width: 90
        },
    })
}

export default CustomDateInput;