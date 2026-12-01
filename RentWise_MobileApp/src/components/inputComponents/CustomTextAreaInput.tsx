import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import CustomLabelText from "./CustomLabelText";
import * as Validations from "../../utils/Validations";
import SVGErrorOutline from "../../assets/icons/ErrorOutline.svg";
import SVGArrowDropUp from "../../assets/icons/ArrowDropUp.svg";

const CustomTextAreaInput = (props: any) => {
  const styles = getStyles();

  const [textVal, setTextVal] = useState("");
  const [isFocus, setIsFocus] = useState(false);
  const [showErrorTooltip, setShowErrorTooltip] = useState(false);
  const [numberOfLines, setNumberOfLines] = useState(props.numberOfLines || 5);
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    setNumberOfLines(props.numberOfLines || 5);
  }, [props.numberOfLines]);

  const validateInput = (text: any) => {
    setErrorText(""); // Reset error before validating

    const { validation } = props;
    if (validation) {
      validation.value = text;
      const validationsMap = Validations as Record<string, any>;
      const validationFn = validationsMap[`check${validation.validationType}`];
      if (validationFn && validationFn(validation)) {
        setErrorText(
          validation.validationMessage ||
          validationsMap[`${validation.validationType}ErrorMessage`] ||
          "Invalid input"
        );
      }
    }
  };

  const handleChangeText = (text: any) => {
    setTextVal(text);
    props.onChangeText?.(text);
    if (props.validation) validateInput(text);
  };

  const handleFocusChange = (focusState: any) => {
    setIsFocus(focusState);
    focusState ? props.onFocus?.() : props.onBlur?.();
  };

  const showError = () => {
    setShowErrorTooltip(true);
    setTimeout(() => setShowErrorTooltip(false), 5000); // Auto-hide after 5 seconds
  };

  return (
    <View style={[styles.mainViewStyle, props.mainViewStyle]}>
      <CustomLabelText props={props} />
      <View
        style={StyleSheet.flatten([
          styles.textInputContainer,
          errorText
            ? styles.textInputError
            : isFocus
              ? styles.textInputFocus
              : styles.textInputBlur,
          { height: numberOfLines * (props.heightVal || 40) },
          props.TextAreaViewStyle,
        ])}
      >
        <TextInput
          style={[styles.textInput, props.style]}
          autoFocus={props.autoFocus}
          onFocus={() => handleFocusChange(true)}
          onBlur={() => handleFocusChange(false)}
          multiline
          numberOfLines={numberOfLines}
          value={props.value || textVal}
          onChangeText={handleChangeText}
          placeholder={props.placeholder || ""}
          placeholderTextColor={props.placeholderTextColor || "#AFAFAF"}
          keyboardType={props.keyboardType || "default"}
          textAlignVertical="top"
         editable={props.editable != undefined ? props.editable : true}
        />
        {/* {errorText && (
          <>
            <View style={styles.iconContainer}>
              <TouchableOpacity onPress={showError}>
                <SVGErrorOutline />
              </TouchableOpacity>
            </View>
            {showErrorTooltip && (
              <View style={[styles.tooltipContainer, { right: 10 }]}>
                <SVGArrowDropUp style={styles.errorArrowIcon} />
                <View style={styles.tooltipBox}>
                  <Text style={styles.tooltipText}>{errorText}</Text>
                </View>
              </View>
            )}
          </>
        )} */}
        {errorText &&
                    <>
                        <TouchableOpacity style={styles.iconContainer} onPress={() => showError()}>
                            <SVGErrorOutline />
                        </TouchableOpacity>
                        {showErrorTooltip && (
                            <View style={[styles.tooltipMainContainer, { top: props?.validation?.isErrorShowOnInput ? 20 : 35 }]}>
                                {props?.validation?.isErrorShowOnInput ?
                                    <></>
                                    :
                                    <SVGArrowDropUp />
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

const getStyles = () =>
  StyleSheet.create({
    mainViewStyle: {
      padding: 10,
    },
    textInputContainer: {
      flexDirection: "row",
      borderRadius: 9,
      borderColor: "#D9D9D9",
      borderWidth: 1,
      backgroundColor: "#FCFAFA",
    },
    textInput: {
      textAlign: "left",
      paddingLeft: 10,
      width: "95%",
      fontSize: 14,
      lineHeight: 21,
      fontWeight: "500",
      color: "#000",
      paddingTop: 10,
    },
    textInputFocus: {
      borderColor: "#2196F3",
      borderWidth: 1,
      backgroundColor: "#F5F5F5",
    },
    textInputBlur: {
      borderColor: "#EAEAEA",
      borderWidth: 1,
      backgroundColor: "#F5F5F5",
    },
    textInputError: {
      borderColor: "red",
      // shadowColor: "red",
      shadowOpacity: 0.2,
      shadowRadius: 2,
      shadowOffset: { height: 1, width: 1 },
    },
    iconContainer: {
      position: "absolute",
      right: 10,
      alignSelf: "center",
    },
    // tooltipContainer: {
    //   position: "absolute",
    //   top: "90%",
    //   backgroundColor: "transparent",
    //   width: "95%",
    //   alignItems: "flex-end",
    // },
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
            top: 30, // Adjust the top position as needed
            right: 10,
            borderRadius: 5,
            zIndex: 2,
            maxWidth: '90%',
            alignItems: 'flex-end',
            height: '100%',
            marginTop: 10
        },
    errorArrowIcon: {
      color: "red",
    },
    tooltipBox: {
      backgroundColor: "red",
      borderRadius: 5,
      padding: 10,
    },
    tooltipText: {
      color: "#FFF",
      fontSize: 12,
    },
  });

export default CustomTextAreaInput;