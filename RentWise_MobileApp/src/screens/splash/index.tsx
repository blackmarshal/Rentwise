import { Animated, Dimensions, Easing, View } from "react-native";
import CurrentThemeProvider from "../../utils/CurrentThemeProvider";
import FastImage from "react-native-fast-image";
import React, { useEffect, useRef } from "react";
import CustomButton from "../../components/CustomButton";
import Fontisto from "react-native-vector-icons/Fontisto";
import { ThemeColors } from "../../styles/colors";

const { height } = Dimensions.get('screen');

const SplashScreen = ({ navigation }: any) => {
    const currentTheme: ThemeColors = CurrentThemeProvider();

    const lightImage = require("../../assets/images/rentwise_light.png");
    const darkImage = require("../../assets/images/rentwise_dark.png");

    const logoTranslateY = useRef(new Animated.Value(height / 8)).current;
    const buttonOpacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        setTimeout(() => {
            Animated.parallel([
                Animated.timing(logoTranslateY, {
                    toValue: 0,
                    duration: 1200,
                    easing: Easing.out(Easing.exp),
                    useNativeDriver: true,
                }),

                Animated.timing(buttonOpacity, {
                    toValue: 1,
                    duration: 800,
                    delay: 400,
                    useNativeDriver: true,
                }),
            ]).start();
        }, 2000);
    }, []);

    return (
        <View
            style={{
                flex: 1,
                backgroundColor: currentTheme.surface,
                paddingHorizontal: 20,
                paddingVertical: 40,
            }}
        >
            <Animated.View
                style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                    transform: [{ translateY: logoTranslateY }],
                }}
            >
                <FastImage
                    style={{ width: 300, height: 300 }}
                    source={currentTheme.dark ? darkImage : lightImage}
                    resizeMode={FastImage.resizeMode.contain}
                />
            </Animated.View>

            <Animated.View
                style={{
                    width: "100%",
                    height:"25%",
                    gap: 15,
                    opacity: buttonOpacity,
                }}
            >
                <CustomButton
                    title={"Get Started Free"}
                    onPressFunction={() => {navigation.replace("register")}}
                    style={{ borderRadius: 30 }}
                    textstyle={{ fontWeight: "bold" }}
                />

                <CustomButton
                    title={"Continue With Google"}
                    onPressFunction={() => {navigation.replace("onboarding")}}
                    icon={
                        <Fontisto
                            name="google"
                            color={currentTheme.primary}
                            size={24}
                        />
                    }
                    style={{
                        borderRadius: 30,
                        backgroundColor: currentTheme.transparent,
                        borderWidth: 1,
                        borderColor: currentTheme.primary,
                    }}
                    textstyle={{
                        fontWeight: "bold",
                        color: currentTheme.primary,
                    }}
                />
            </Animated.View>
        </View>
    );
};

export default SplashScreen;