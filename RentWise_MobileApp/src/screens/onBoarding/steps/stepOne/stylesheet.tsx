import { StyleSheet } from "react-native";
import { ThemeColors } from "../../../../styles/colors";
import { FontFamily } from "../../../../styles/fonts";

const getStyles = (currentTheme: ThemeColors) => {
    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: currentTheme.surface,
            zIndex: 999
        },
        titleContainer: {
            marginTop: 0,
            marginBottom: "5%"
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
        locationContainer:{
            height: 80,
            borderWidth: 1.5,
            borderRadius: 16,
            borderColor: currentTheme.primary,
            overflow:"hidden",
            flexDirection:"row",
            justifyContent:"center",
            alignItems:"center"
        }
    })
}

export default getStyles;