import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import { AnimatedEntrance, Avatar, BadgeTag, ScreenContainer } from '../../components';

const ChatListScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { chats, markThreadRead } = useAppState();

  return (
    <ScreenContainer
      title="Messages"
      subtitle="Landlords & roommate conversations"
      onBack={() => navigation.goBack()}
      scrollable
    >
      <View style={{ gap: 10 }}>
        {chats.map((thread, idx) => (
          <AnimatedEntrance key={thread.id} index={idx}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                markThreadRead(thread.id);
                navigation.navigate('chatRoom', { threadId: thread.id });
              }}
              style={[
                styles.threadCard,
                {
                  backgroundColor: currentTheme.surface,
                  borderColor: thread.unreadCount > 0 ? currentTheme.primary : currentTheme.border,
                },
              ]}
            >
              <Avatar name={thread.name} size={48} verified={thread.verified} />
              <View style={{ flex: 1 }}>
                <View style={styles.topRow}>
                  <Text style={[styles.name, { color: currentTheme.textPrimary }]} numberOfLines={1}>
                    {thread.name}
                  </Text>
                  <Text style={[styles.time, { color: currentTheme.textSecondary }]}>
                    {thread.lastTimestamp}
                  </Text>
                </View>
                <View style={styles.roleRow}>
                  <BadgeTag
                    label={thread.roleLabel}
                    tone={thread.isLandlord ? 'primary' : 'success'}
                  />
                  {thread.propertyTitle ? (
                    <Text style={[styles.propRef, { color: currentTheme.textSecondary }]} numberOfLines={1}>
                      {thread.propertyTitle}
                    </Text>
                  ) : null}
                </View>
                <Text style={[styles.preview, { color: currentTheme.textSecondary }]} numberOfLines={1}>
                  {thread.lastMessage}
                </Text>
              </View>
              {thread.unreadCount > 0 ? (
                <View style={[styles.unreadBadge, { backgroundColor: currentTheme.primary }]}>
                  <Text style={[styles.unreadText, { color: currentTheme.white }]}>
                    {thread.unreadCount}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
          </AnimatedEntrance>
        ))}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  threadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    flex: 1,
  },
  time: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  propRef: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    flex: 1,
  },
  preview: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    marginTop: 5,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
  },
});

export default ChatListScreen;
