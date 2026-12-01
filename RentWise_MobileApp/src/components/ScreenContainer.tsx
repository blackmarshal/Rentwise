import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import {
  getAppStateSnapshot,
  retryServerConnection,
  subscribeAppState,
} from '../services/appStorage';
import { NetworkStatusBanner } from './NetworkStatusBanner';

interface ScreenContainerProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  scrollable?: boolean;
  keyboardAware?: boolean;
  footer?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  noHorizontalPadding?: boolean;
  surfaceBackground?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  hideNetworkBanner?: boolean;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  title,
  subtitle,
  onBack,
  rightAction,
  scrollable = false,
  keyboardAware = false,
  footer,
  style,
  contentContainerStyle,
  noHorizontalPadding = false,
  surfaceBackground = false,
  refreshing = false,
  onRefresh,
  hideNetworkBanner = false,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const insets = useSafeAreaInsets();
  const styles = createStyles(currentTheme);
  const [netState, setNetState] = useState(() => {
    const snap = getAppStateSnapshot();
    return { networkStatus: snap.networkStatus, isSyncing: snap.isSyncing };
  });

  useEffect(() => {
    return subscribeAppState(snap => {
      setNetState(prev =>
        prev.networkStatus === snap.networkStatus && prev.isSyncing === snap.isSyncing
          ? prev
          : { networkStatus: snap.networkStatus, isSyncing: snap.isSyncing }
      );
    });
  }, []);

  const hasHeader = Boolean(title || onBack || rightAction);
  const bg = surfaceBackground ? currentTheme.surface : currentTheme.background;

  const body = scrollable ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={currentTheme.primary}
            colors={[currentTheme.primary]}
          />
        ) : undefined
      }
      contentContainerStyle={[
        styles.scrollContent,
        noHorizontalPadding && { paddingHorizontal: 0 },
        contentContainerStyle,
      ]}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.innerBody,
        noHorizontalPadding && { paddingHorizontal: 0 },
        contentContainerStyle,
      ]}
    >
      {children}
    </View>
  );

  const wrappedBody = keyboardAware ? (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {body}
    </KeyboardAvoidingView>
  ) : (
    body
  );

  return (
    <View style={[styles.root, { backgroundColor: bg, paddingTop: insets.top }, style]}>
      {hasHeader && (
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {onBack && (
              <TouchableOpacity
                onPress={onBack}
                activeOpacity={0.75}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.backBtn}
              >
                <Feather name="arrow-left" size={20} color={currentTheme.textPrimary} />
              </TouchableOpacity>
            )}
            <View style={{ flex: 1 }}>
              {title ? (
                <Text style={styles.headerTitle} numberOfLines={1}>
                  {title}
                </Text>
              ) : null}
              {subtitle ? (
                <Text style={styles.headerSubtitle} numberOfLines={1}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          </View>
          {rightAction ? <View style={styles.headerRight}>{rightAction}</View> : null}
        </View>
      )}
      {!hideNetworkBanner ? (
        <NetworkStatusBanner
          status={netState.networkStatus}
          syncing={netState.isSyncing}
          onRetry={retryServerConnection}
        />
      ) : null}
      <View style={{ flex: 1 }}>{wrappedBody}</View>
      {footer ? (
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 14) },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </View>
  );
};

const createStyles = (currentTheme: ThemeColors) =>
  StyleSheet.create({
    root: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: currentTheme.border,
      backgroundColor: currentTheme.surface,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      gap: 12,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: currentTheme.background,
      borderWidth: 1,
      borderColor: currentTheme.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontFamily: FontFamily.bold,
      fontSize: 18,
      color: currentTheme.textPrimary,
    },
    headerSubtitle: {
      fontFamily: FontFamily.regular,
      fontSize: 12,
      color: currentTheme.textSecondary,
      marginTop: 2,
    },
    headerRight: {
      marginLeft: 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    innerBody: {
      flex: 1,
      paddingHorizontal: 16,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 28,
    },
    footer: {
      paddingHorizontal: 16,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: currentTheme.border,
      backgroundColor: currentTheme.surface,
    },
  });

export default ScreenContainer;
