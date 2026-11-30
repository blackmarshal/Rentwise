import React from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FontFamily } from '../styles/fonts';
import { ThemeColors } from '../styles/colors';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { usePressScaleAnimation } from '../utils/Animations';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

const CustomButton = (props: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const styles = createStyles(currentTheme);
  const { scale, onPressIn, onPressOut } = usePressScaleAnimation(0.97);

  const variant: ButtonVariant = props.variant || 'primary';
  const isSmall = props.size === 'sm';

  const variantContainerStyle = (() => {
    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: currentTheme.primarySoft,
          borderWidth: 1,
          borderColor: currentTheme.primary,
        };
      case 'outline':
        return {
          backgroundColor: currentTheme.transparent,
          borderWidth: 1.5,
          borderColor: currentTheme.primary,
        };
      case 'ghost':
        return {
          backgroundColor: currentTheme.transparent,
          borderWidth: 0,
        };
      case 'danger':
        return {
          backgroundColor: currentTheme.error,
        };
      case 'primary':
      default:
        return {
          backgroundColor: currentTheme.primary,
        };
    }
  })();

  const variantTextStyle = (() => {
    switch (variant) {
      case 'secondary':
      case 'outline':
      case 'ghost':
        return { color: currentTheme.primary };
      case 'danger':
      case 'primary':
      default:
        return { color: currentTheme.white };
    }
  })();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={() => {
          if (props.onPressFunction) {
            props.onPressFunction();
          } else if (props.onPress) {
            props.onPress();
          }
        }}
        hitSlop={{ top: 8, bottom: 8, right: 8, left: 8 }}
        style={[
          styles.button,
          isSmall && styles.buttonSmall,
          variantContainerStyle,
          ...(props.style ? [props.style] : []),
          props.disabled && styles.appButtonDisabled,
        ]}
        disabled={props.disabled === true}
      >
        {props.isLoading ? (
          <View style={[styles.container, styles.horizontal]}>
            <ActivityIndicator
              color={variant === 'outline' || variant === 'ghost' ? currentTheme.primary : currentTheme.white}
              size="small"
            />
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            {props.icon && (
              <View style={[styles.iconStyle, ...(props.iconStyle ? [props.iconStyle] : [])]}>
                {props.icon}
              </View>
            )}
            <Text
              style={[
                styles.text,
                isSmall && styles.textSmall,
                variantTextStyle,
                ...(props.textstyle ? [props.textstyle] : []),
                props.disabled && styles.textDisabled,
              ]}
            >
              {props.title}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
};

export const createStyles = (currentTheme: ThemeColors) =>
  StyleSheet.create({
    text: {
      color: currentTheme.white,
      textAlign: 'center',
      fontFamily: FontFamily.semiBold,
      fontSize: 15,
    },
    textSmall: {
      fontSize: 13,
    },
    textDisabled: {
      color: currentTheme.textSecondary,
      textAlign: 'center',
    },
    button: {
      backgroundColor: currentTheme.primary,
      width: '100%',
      height: 54,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      paddingHorizontal: 18,
    },
    buttonSmall: {
      height: 44,
      borderRadius: 12,
      paddingHorizontal: 14,
    },
    appButtonDisabled: {
      backgroundColor: currentTheme.disabled,
      borderColor: currentTheme.disabled,
    },
    container: {
      flex: 1,
      justifyContent: 'center',
    },
    horizontal: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      padding: 10,
    },
    iconStyle: {
      justifyContent: 'center',
      marginRight: 8,
    },
  });

export default CustomButton;
