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
        }
    })
}

export default getStyles;