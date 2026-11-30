import { StyleSheet } from "react-native";
import { ThemeColors } from "../../styles/colors";
import { FontFamily } from "../../styles/fonts";

const getStyles = (currentTheme: ThemeColors) => {
    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: currentTheme.surface,
            padding: 16,
            paddingBottom: 0,
            justifyContent:"space-evenly"
        },
        titleContainer: {
            marginTop: "20%",
            marginBottom: "10%"
        },
        title: {
            fontSize: 30,
            color: currentTheme.textPrimary,
            fontFamily: FontFamily.extraBold
        },
        subTitle: {
            fontSize: 12,
            color: currentTheme.textSecondary,
            fontFamily: FontFamily.semiBold
        },
        profileContainer: {
            borderWidth: 1,
            borderColor: currentTheme.border,
            flexDirection: "row",
            borderRadius: 12,
            height: "13%",
            padding: 15,
            justifyContent: "space-between"
        },
        imageContainer: {
            width: "25%",
            borderRadius: 20,
            borderWidth: 2,
            borderColor: currentTheme.primary,
            borderStyle: 'dashed',
            backgroundColor: `${currentTheme.primary}15`,
            justifyContent: "center",
            alignItems: "center"
        },
        imageTextContainer: {
            width: "70%",
            justifyContent: "center"
        },
        plusBadage: {
            backgroundColor: currentTheme.primary,
            height: 24,
            width: 24,
            borderRadius: 50,
            justifyContent: "center",
            alignItems: "center",
            position: "absolute",
            bottom: -10,
            right: -10
        },
        imageTextTitle: {
            fontSize: 24,
            color: currentTheme.textPrimary,
            fontFamily: FontFamily.semiBold
        },
        imageTextSubTitle: {
            fontSize: 12,
            color: currentTheme.textSecondary,
            fontFamily: FontFamily.regular
        },
        createMyAccountView: {
            paddingTop: 20,
            borderTopWidth: 1,
            borderTopColor: currentTheme.border,
            backgroundColor: currentTheme.surface,
            height: "16%"
        },
        alreadySignInTextView: {
            flexDirection: "row",
            alignSelf: "center",
            marginTop: 10
        },
        alreadySignInText: {
            color: currentTheme.textPrimary,
            fontFamily: FontFamily.medium
        },
        SignInText: {
            color: currentTheme.primary,
            fontFamily: FontFamily.bold
        },
    })
}

export default getStyles;