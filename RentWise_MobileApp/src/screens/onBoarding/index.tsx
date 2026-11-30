import { Button, Text, TouchableOpacity, View } from "react-native";
import CurrentThemeProvider from "../../utils/CurrentThemeProvider";
import getStyles from "./stylesheet";
import { ThemeColors } from "../../styles/colors";
import React, { useState } from "react";
import StepOne from "./steps/stepOne/stepOne";
import StepTwo from "./steps/stepTwo";
import StepThree from "./steps/stepThree";
import StepFour from "./steps/stepFour";
import { FontFamily } from "../../styles/fonts";
import CustomButton from "../../components/CustomButton";


const OnBoardingScreen = ({ navigation }: any) => {
    const currentTheme: ThemeColors = CurrentThemeProvider()
    const styles = getStyles(currentTheme)

    const [currentSteps, setCurrentSteps] = useState(1)

    const nextStep = () => {
        if (currentSteps < 4) {
            setCurrentSteps(currentSteps + 1)
        }
    }

    const prevStep = () => {
        if (currentSteps > 1) {
            setCurrentSteps(currentSteps - 1)
        }
    }

    const renderSteps = () => {
        switch (currentSteps) {
            case 1:
                return (
                    <StepOne
                    // formData={formData}
                    // setFormData={setFormData}
                    />
                );
            case 2:
                return (
                    <StepTwo
                    // formData={formData}
                    // setFormData={setFormData}
                    />
                );

            case 3:
                return (
                    <StepThree
                    // formData={formData}
                    // setFormData={setFormData}
                    />
                );

            case 4:
                return (
                    <StepFour
                    // formData={formData}
                    // setFormData={setFormData}
                    />
                );
            default:
                return null;
        }
    }
    return (
        <>
            <View style={{ flex: 1, padding: 16, backgroundColor: currentTheme.surface }}>
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginBottom: 10,
                        marginTop: 10,
                    }}
                >
                    {[1, 2, 3, 4].map((step, index) => (
                        <React.Fragment key={step}>
                            <View
                                style={{
                                    flex: 1,
                                    height: 6,
                                    borderRadius: 10,
                                    backgroundColor:
                                        currentSteps >= step
                                            ? currentTheme.primary
                                            : currentTheme.disabled,
                                }}
                            />

                            {index !== 3 && (
                                <View style={{ width: 8 }} />
                            )}
                        </React.Fragment>
                    ))}
                </View>
                <View style={{ flexDirection: "row", justifyContent: 'space-between' }}>
                    <Text style={{ fontFamily: FontFamily.bold, color: currentTheme.textSecondary }}>STEP {currentSteps} OF 4</Text>
                    <TouchableOpacity onPress={nextStep}>
                        <Text style={{ fontFamily: FontFamily.bold, color: currentTheme.primary }}>Skip</Text>
                    </TouchableOpacity>
                </View>
                {renderSteps()}
            </View>
            <View style={{
                paddingTop: 20,
                borderTopWidth: 1,
                borderTopColor: currentTheme.border,
                backgroundColor: currentTheme.surface,
                height: "12%"
            }}>
                <CustomButton
                    title={"Create my account"}
                    onPressFunction={() => { prevStep() }}
                    style={{ borderRadius: 30, width: "90%" }}
                />
            </View>
        </>
    );
}

export default OnBoardingScreen;