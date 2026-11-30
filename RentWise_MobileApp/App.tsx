import { StatusBar, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import * as Colors from './src/styles/colors';
import { ThemeContext } from './src/utils/ThemeContext';
import { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import SplashScreen from './src/screens/splash';
import CommingSoon from './src/screens/commingSoon';
import RegistrationScreen from './src/screens/register';
import LoginScreen from './src/screens/login';
import DashboardScreen from './src/screens/dashboard';
import OnBoardingScreen from './src/screens/onBoarding';

function App() {
  const systemColorScheme = useColorScheme();
  const isDarkMode = systemColorScheme === 'dark';
  const [currentTheme, setCurrentTheme] = useState(Colors.lightTheme);

  useEffect(() => {
    setCurrentTheme(isDarkMode ? Colors.darkTheme : Colors.lightTheme);
  }, [systemColorScheme]);

  const Stack = createStackNavigator();
  const AppContent = () => {
    return (
      <Stack.Navigator initialRouteName='splash' screenOptions={{ headerShown: false, animation:"slide_from_right"}}>
        <Stack.Screen name="splash" component={SplashScreen} />
        <Stack.Screen name="login" component={LoginScreen} />
        <Stack.Screen name="register" component={RegistrationScreen} />
        <Stack.Screen name="onboarding" component={OnBoardingScreen} />
        <Stack.Screen name="dashboard" component={DashboardScreen} />
      </Stack.Navigator>
    )
  }

  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={{ currentTheme, setCurrentTheme }}>
        <NavigationContainer>
          <StatusBar
            backgroundColor={currentTheme.primary}
            translucent
            barStyle='light-content'
          />
          <AppContent />
        </NavigationContainer>
      </ThemeContext.Provider>
    </SafeAreaProvider>
  )
}

export default App;
