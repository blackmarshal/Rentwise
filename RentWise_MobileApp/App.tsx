import React, { useEffect, useState } from 'react';
import { AppState, StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { Provider } from 'react-redux';
import * as Colors from './src/styles/colors';
import { ThemeContext } from './src/utils/ThemeContext';
import AppNavigator from './src/navigations/AppNavigator';
import { navigationRef } from './src/navigations/navigationRef';
import { store } from './src/redux/store';
import { GlobalAppUpdateModal } from './src/components/AppUpdateModal';
import { checkForAppUpdate } from './src/services/appUpdateService';

function App() {
  const systemColorScheme = useColorScheme();
  const isDarkMode = systemColorScheme === 'dark';
  const [currentTheme, setCurrentTheme] = useState(
    isDarkMode ? Colors.darkTheme : Colors.lightTheme
  );

  useEffect(() => {
    setCurrentTheme(isDarkMode ? Colors.darkTheme : Colors.lightTheme);
  }, [systemColorScheme]);

  useEffect(() => {
    checkForAppUpdate({ forceNetwork: true }).catch(() => {});
    const sub = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        checkForAppUpdate().catch(() => {});
      }
    });
    return () => {
      sub.remove();
    };
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeContext.Provider value={{ currentTheme, setCurrentTheme }}>
          <NavigationContainer ref={navigationRef}>
            <StatusBar
              backgroundColor={currentTheme.surface}
              translucent
              barStyle={currentTheme.dark ? 'light-content' : 'dark-content'}
            />
            <AppNavigator />
          </NavigationContainer>
          <GlobalAppUpdateModal />
        </ThemeContext.Provider>
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
