import { ScrollView, Text, View } from "react-native";
import CurrentThemeProvider from "../../utils/CurrentThemeProvider";
import getStyles from "./stylesheet";
import CustomInput from "../../components/inputComponents";
import Feather from "react-native-vector-icons/Feather";
import CustomButton from "../../components/CustomButton";


const RegistrationScreen = ({ navigation }: any) => {
    const currentTheme = CurrentThemeProvider()
    const styles = getStyles(currentTheme)
    return (
        <View style={{ flex: 1 }}>
            <View style={styles.container}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.title}>Create account</Text>
                        <Text style={styles.subTitle}>Join 50,000+ renters making smarter decisions</Text>
                    </View>
                    <View style={styles.profileContainer}>
                        <View style={styles.imageContainer}>
                            <Feather name="camera" color={currentTheme.primary} size={24} />
                            <View style={styles.plusBadage}>
                                <Feather name="plus" color={currentTheme.white} size={16} />
                            </View>
                        </View>
                        <View style={styles.imageTextContainer}>
                            <Text style={styles.imageTextTitle}>Upload profile photo</Text>
                            <Text style={styles.imageTextSubTitle}>Helps landlords trust you 3x faster</Text>
                        </View>
                    </View>
                    <View>
                        <CustomInput inputType='Text' labelText="Full name" />
                        <CustomInput inputType='Text' PhoneEnabled countryCode={[{ id: 91, label: "+91", value: "91" }]} labelText="Phone number" />
                        <View style={{ flexDirection: 'row', gap: 14}}>
                            <CustomInput inputType='Text' labelText="Age" mainViewStyle={{ width:"48%" }} />
                            <CustomInput inputType='Dropdown' mainViewStyle={{ width:"48%" }} data={[{ label: "Male", value: "Male" }, { label: "Female", value: "Female" }, { label: "Other", value: "Other" }]} labelText="Gender" />
                        </View>
                        <CustomInput inputType='Dropdown' data={[{ label: "Owner", value: "Owner" }, { label: "Tenant", value: "Tenant" }]} labelText="Roles" />
                        <CustomInput inputType='Text' labelText="Profession / student status" />
                        <CustomInput inputType='Text' labelText="Email address" />
                    </View>
                </ScrollView>
            </View>
            <View style={styles.createMyAccountView}>
                <CustomButton
                    title={"Create my account"}
                    onPressFunction={() => { navigation.navigate("onboarding") }}
                    style={{ borderRadius: 30, width: "90%" }}
                />
                <View style={styles.alreadySignInTextView}>
                    <Text style={styles.alreadySignInText}>Already have an account? </Text>
                    <Text onPress={() => navigation.replace('login')} style={styles.SignInText}>Sign in</Text>
                </View>
            </View>
        </View>
    );
}

export default RegistrationScreen;