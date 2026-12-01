import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { MainTabKey } from '../types';
import { usePressScaleAnimation } from '../utils/Animations';

interface CustomTabBarProps {
  activeTab: MainTabKey;
  onSelectTab: (tab: MainTabKey) => void;
  compareCount?: number;
  chatUnreadCount?: number;
}

const TAB_ITEMS: { key: MainTabKey; label: string; icon: string; activeIcon: string }[] = [
  { key: 'Home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'Explore', label: 'Explore', icon: 'compass-outline', activeIcon: 'compass' },
  { key: 'Compare', label: 'Compare', icon: 'scale-balance', activeIcon: 'scale-balance' },
  { key: 'Chat', label: 'Chat', icon: 'message-text-outline', activeIcon: 'message-text' },
  { key: 'Profile', label: 'Profile', icon: 'account-outline', activeIcon: 'account' },
];

const TabItem: React.FC<{
  item: (typeof TAB_ITEMS)[number];
  isActive: boolean;
  badgeCount?: number;
  onPress: () => void;
  theme: ThemeColors;
}> = ({ item, isActive, badgeCount = 0, onPress, theme }) => {
  const { scale, onPressIn, onPressOut } = usePressScaleAnimation(0.92);

  return (
    <Pressable
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={onPress}
      style={styles.tabBtn}
    >
      <Animated.View
        style={[
          styles.tabInner,
          isActive && { backgroundColor: theme.primarySoft },
          { transform: [{ scale }] },
        ]}
      >
        <View style={{ position: 'relative' }}>
          <MaterialCommunityIcons
            name={isActive ? item.activeIcon : item.icon}
            size={22}
            color={isActive ? theme.primary : theme.textSecondary}
          />
          {badgeCount > 0 ? (
            <View
              style={[
                styles.badge,
                { backgroundColor: theme.primary, borderColor: theme.surface },
              ]}
            >
              <Text style={[styles.badgeText, { color: theme.white }]}>{badgeCount}</Text>
            </View>
          ) : null}
        </View>
        <Text
          style={[
            styles.tabLabel,
            {
              color: isActive ? theme.primary : theme.textSecondary,
              fontFamily: isActive ? FontFamily.semiBold : FontFamily.regular,
            },
          ]}
        >
          {item.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
};

export const CustomTabBar: React.FC<CustomTabBarProps> = ({
  activeTab,
  onSelectTab,
  compareCount = 0,
  chatUnreadCount = 0,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: currentTheme.surface,
          borderTopColor: currentTheme.border,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      {TAB_ITEMS.map(item => {
        const badge =
          item.key === 'Compare'
            ? compareCount
            : item.key === 'Chat'
            ? chatUnreadCount
            : 0;
        return (
          <TabItem
            key={item.key}
            item={item}
            isActive={activeTab === item.key}
            badgeCount={badge}
            onPress={() => onSelectTab(item.key)}
            theme={currentTheme}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 6,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
    minWidth: 58,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 3,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -9,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
  },
});
