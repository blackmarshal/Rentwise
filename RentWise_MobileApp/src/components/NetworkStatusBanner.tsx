import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { NetworkStatus } from '../types';

interface NetworkStatusBannerProps {
  status: NetworkStatus;
  syncing?: boolean;
  onRetry?: () => void;
}

export const NetworkStatusBanner: React.FC<NetworkStatusBannerProps> = ({
  status,
  syncing = false,
  onRetry,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();

  if (status === 'online' && !syncing) return null;

  if (status === 'online' && syncing) {
    return (
      <View style={[styles.bar, { backgroundColor: currentTheme.primarySoft }]}>
        <ActivityIndicator size="small" color={currentTheme.primary} />
        <Text style={[styles.text, { color: currentTheme.primary }]}>
          Syncing latest listings & updates...
        </Text>
      </View>
    );
  }

  const isMaintenance = status === 'maintenance';
  const bg = isMaintenance ? currentTheme.warningSoft : currentTheme.errorSoft;
  const fg = isMaintenance ? currentTheme.warning : currentTheme.error;

  return (
    <View style={[styles.bar, { backgroundColor: bg }]}>
      <Feather
        name={isMaintenance ? 'tool' : 'wifi-off'}
        size={14}
        color={fg}
      />
      <Text style={[styles.text, { color: fg }]} numberOfLines={1}>
        {isMaintenance
          ? 'Server under maintenance · Read-only cached mode'
          : 'Offline · Showing cached data'}
      </Text>
      {onRetry ? (
        <TouchableOpacity
          onPress={onRetry}
          style={[styles.retryBtn, { backgroundColor: fg }]}
        >
          <Text style={[styles.retryText, { color: currentTheme.white }]}>Retry</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  text: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
  },
  retryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  retryText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
  },
});
