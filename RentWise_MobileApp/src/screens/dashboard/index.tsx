import React from 'react';
import { View } from 'react-native';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import getStyles from './stylesheet';
import * as dashboardController from './dashboardController';

const DashboardScreen = ({ navigation }: any) => {
  const currentTheme = CurrentThemeProvider();
  const styles = getStyles(currentTheme);
  void dashboardController.getDashboardSummary();
  void navigation;

  return <View style={styles.container} />;
};

export default DashboardScreen;
