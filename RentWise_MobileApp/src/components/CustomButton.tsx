import React from 'react';
import {
    Pressable,
    Text,
    StyleSheet,
    View,
    ActivityIndicator,
} from 'react-native';
import * as Colors from '../styles/colors';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { FontFamily } from '../styles/fonts';

const CustomButton = (props: any) => {
    const currentTheme = CurrentThemeProvider();
    const styles = createStyles(currentTheme);

    return (
        <Pressable
            onPress={() => { props.onPressFunction ? props.onPressFunction() : null }}
            hitSlop={{ top: 10, bottom: 10, right: 10, left: 10 }}
            style={[
                styles.button,
                ...(props.style ? [props.style] : []),
                props.disabled && styles.appButtonDisabled
            ]}
            disabled={props.disabled === true ? true : false}>
            {props.isLoading ?
                <View style={[styles.container, styles.horizontal]}>
                    <ActivityIndicator color={currentTheme.white} size="small" />
                </View>
                :
                <View style={{ flexDirection: 'row', alignItems: 'center', }}>
                    {props.icon &&
                        <View style={[
                            styles.iconStyle,
                            ...(props.iconStyle ? [props.iconStyle] : [])
                        ]}>
                            {props.icon}
                        </View>
                    }
                    <Text style={[
                        styles.text,
                        ...(props.textstyle ? [props.textstyle] : []),
                        props.disabled && styles.textDisabled
                    ]}>
                        {props.title}
                    </Text>
                </View>
            }
        </Pressable>
    );
};

export const createStyles = (currentTheme: any) => {
    return StyleSheet.create({
        text: {
            color: currentTheme.white,
            textAlign: 'center',
            fontFamily: FontFamily.extraBold
        },
        textDisabled: {
            color: currentTheme.textSecondary,
            textAlign: 'center',
        },
        button: {
            backgroundColor: currentTheme.primary,
            width: '100%',
            height: 55,
            borderRadius: 10,
            alignItems: 'center',
            justifyContent: 'center',
            alignSelf: 'center',
            // top: 30,
        },
        appButtonDisabled: {
            backgroundColor: currentTheme.disabled,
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
            marginRight: '3%',
        }
    });
};

export default CustomButton;
