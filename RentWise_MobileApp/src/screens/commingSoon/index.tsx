import React from 'react';
import { Text, View } from 'react-native';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import * as commingSoonController from './commingSoonController';
import styles from './stylesheet';

const CommingSoon = () => {
  const currentTheme = CurrentThemeProvider();
  return (
    <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
      <Text style={[styles.title, { color: currentTheme.textPrimary }]}>
        {commingSoonController.getComingSoonMessage()}
      </Text>
    </View>
  );
};

export default CommingSoon;
