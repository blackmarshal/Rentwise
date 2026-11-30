import { Text, View } from "react-native";
import CurrentThemeProvider from "../../utils/CurrentThemeProvider";

const CommingSoon = () => {
    const currentTheme = CurrentThemeProvider()
    return (
        <View style={{ flex: 1, backgroundColor: currentTheme.background, justifyContent:"center", alignItems:"center"}}>
            <Text style={{ color: currentTheme.textPrimary, fontSize: 16, fontWeight:"bold"}}>Comming Soon</Text>
        </View>
    )
}

export default CommingSoon;