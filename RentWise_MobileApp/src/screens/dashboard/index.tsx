import { ScrollView, Text, View } from "react-native";
import CurrentThemeProvider from "../../utils/CurrentThemeProvider";
import getStyles from "./stylesheet";



const DashboardScreen = ({ navigation }: any) => {
    const currentTheme = CurrentThemeProvider()
    const styles = getStyles(currentTheme)
    return (
        <View style={styles.container}>

        </View>
    );
}

export default DashboardScreen;