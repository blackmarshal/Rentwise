import { ScrollView, Text, View } from "react-native";
import CurrentThemeProvider from "../../utils/CurrentThemeProvider";
import getStyles from "./stylesheet";
import CustomInput from "../../components/inputComponents";
import Feather from "react-native-vector-icons/Feather";
import CustomButton from "../../components/CustomButton";
import Fontisto from "react-native-vector-icons/Fontisto";



const LoginScreen = ({ navigation }: any) => {
    const currentTheme = CurrentThemeProvider()
    const styles = getStyles(currentTheme)
    return (
        <View style={{ flex: 1 }}>
            <View style={styles.container}>
                <View>
                    <View style={styles.titleContainer}>
                        <Text style={styles.title}>Welcome back</Text>
                        <Text style={styles.subTitle}>Sign in to your account</Text>
                    </View>
                    <View>
                        <CustomInput inputType='Text' PhoneEnabled countryCode={[{ id: 91, label: "+91", value: "91" }]} labelText="Phone number" />
                        <CustomInput inputType='Text' labelText="Password" />
                    </View>
                </View>
                <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 10 }}>
                    <View style={{ width: "45%", backgroundColor: currentTheme.textPrimary, height: 1 }} />
                    <Text style={{ color: currentTheme.textPrimary }}>or</Text>
                    <View style={{ width: "45%", backgroundColor: currentTheme.textPrimary, height: 1 }} />
                </View>

                <CustomButton
                    title={"Continue With Google"}
                    onPressFunction={() => { navigation.replace("register") }}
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
                <View/>
                <View/>
                <View/>
                <View/>
                <View/>
            </View>
            <View style={styles.createMyAccountView}>
                <CustomButton
                    title={"Sign In"}
                    onPressFunction={() => { navigation.replace("dashboard") }}
                    style={{ borderRadius: 30, width: "90%" }}
                />
                <View style={styles.alreadySignInTextView}>
                    <Text style={styles.alreadySignInText}>Don't have an account? </Text>
                    <Text onPress={() => navigation.navigate('register')} style={styles.SignInText}>Create account</Text>
                </View>
            </View>
        </View>
    );
}

export default LoginScreen;