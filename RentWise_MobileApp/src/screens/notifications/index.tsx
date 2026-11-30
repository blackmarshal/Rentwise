import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import { NotificationItem } from '../../types';
import {
  AnimatedEntrance,
  ScreenContainer,
  SelectableChip,
  StateFeedbackView,
} from '../../components';

const CATEGORIES = ['All', 'Price Drops', 'Matches', 'Messages', 'Listings'] as const;

const NotificationsScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppState();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const items = notifications.filter(
    n => category === 'All' || n.category === category
  );

  const handleOpen = (item: NotificationItem) => {
    markNotificationRead(item.id);
    if (item.targetScreen === 'ListingDetail') {
      navigation.navigate('listingDetail', item.targetParams);
    } else if (item.targetScreen === 'RoommateMatching') {
      navigation.navigate('roommateMatching');
    } else if (item.targetScreen === 'ChatRoom') {
      navigation.navigate('chatRoom', item.targetParams);
    }
  };

  return (
    <ScreenContainer
      title="Smart Alerts"
      subtitle="Price drops, matches & booking updates"
      onBack={() => navigation.goBack()}
      scrollable
      rightAction={
        <TouchableOpacity onPress={markAllNotificationsRead}>
          <Text style={[styles.markAll, { color: currentTheme.primary }]}>Mark all read</Text>
        </TouchableOpacity>
      }
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {CATEGORIES.map(cat => (
          <SelectableChip
            key={cat}
            label={cat}
            selected={category === cat}
            onPress={() => setCategory(cat)}
          />
        ))}
      </ScrollView>

      {items.length === 0 ? (
        <View style={{ marginTop: 40 }}>
          <StateFeedbackView
            tone="primary"
            icon={<MaterialCommunityIcons name="bell-sleep-outline" size={34} color={currentTheme.white} />}
            title="All caught up"
            description="No alerts in this category yet. We monitor rent drops and vacancies automatically."
          />
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {items.map((item, idx) => (
            <AnimatedEntrance key={item.id} index={idx}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleOpen(item)}
                style={[
                  styles.card,
                  {
                    backgroundColor: item.unread ? currentTheme.primarySoft : currentTheme.surface,
                    borderColor: item.unread ? currentTheme.primary : currentTheme.border,
                  },
                ]}
              >
                <View style={[styles.iconBox, { backgroundColor: currentTheme.surface }]}>
                  <MaterialCommunityIcons
                    name={
                      item.category === 'Price Drops'
                        ? 'tag-arrow-down-outline'
                        : item.category === 'Matches'
                        ? 'account-heart-outline'
                        : item.category === 'Messages'
                        ? 'message-reply-text-outline'
                        : 'home-alert-outline'
                    }
                    size={20}
                    color={currentTheme.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.titleRow}>
                    <Text style={[styles.title, { color: currentTheme.textPrimary }]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={[styles.time, { color: currentTheme.textSecondary }]}>
                      {item.timeAgo}
                    </Text>
                  </View>
                  <Text style={[styles.body, { color: currentTheme.textSecondary }]}>
                    {item.body}
                  </Text>
                </View>
                {item.unread ? (
                  <View style={[styles.unreadDot, { backgroundColor: currentTheme.primary }]} />
                ) : null}
              </TouchableOpacity>
            </AnimatedEntrance>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  markAll: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  chips: {
    gap: 8,
    paddingBottom: 14,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    flex: 1,
  },
  time: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export default NotificationsScreen;
