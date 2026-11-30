import React, { useEffect, useState } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import * as Colors from './src/styles/colors';
import { ThemeContext } from './src/utils/ThemeContext';
import { AppStateProvider } from './src/context/AppStateContext';
import AppNavigator from './src/navigations/AppNavigator';

function App() {
  const systemColorScheme = useColorScheme();
  const isDarkMode = systemColorScheme === 'dark';
  const [currentTheme, setCurrentTheme] = useState(
    isDarkMode ? Colors.darkTheme : Colors.lightTheme
  );

  useEffect(() => {
    setCurrentTheme(isDarkMode ? Colors.darkTheme : Colors.lightTheme);
  }, [systemColorScheme]);

  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={{ currentTheme, setCurrentTheme }}>
        <AppStateProvider>
          <NavigationContainer>
            <StatusBar
              backgroundColor={currentTheme.surface}
              translucent
              barStyle={currentTheme.dark ? 'light-content' : 'dark-content'}
            />
            <AppNavigator />
          </NavigationContainer>
        </AppStateProvider>
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
}

export default App;
