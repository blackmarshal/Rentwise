import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { ChatThread } from '../../types';
import {
  AnimatedEntrance,
  CustomModalDialog,
  ScreenContainer,
  StateFeedbackView,
} from '../../components';
import * as chatListController from './chatListController';
import type { InboxFilter } from './chatListController';
import styles from './stylesheet';

const FILTER_OPTIONS: { key: InboxFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'landlords', label: 'Landlords' },
  { key: 'roommates', label: 'Roommates' },
];

const getInitial = (name: string) => (name?.trim()?.charAt(0) || 'R').toUpperCase();

const getSubtitleText = (thread: ChatThread) => {
  const role = thread.isLandlord ? 'Landlord' : 'Roommate';
  const area = thread.locality || thread.propertyTitle || 'Baner';
  return `${role} · ${area}`;
};

const getPreviewText = (thread: ChatThread) => {
  const lastMsg = thread.messages?.[thread.messages.length - 1];
  const isFromMe =
    thread.lastMessageSender === 'me' || (lastMsg && lastMsg.sender === 'me');
  const body = thread.lastMessage || 'Start a conversation';
  return isFromMe && !body.startsWith('You:') ? `You: ${body}` : body;
};

const ChatListScreen = ({ navigation, isTab = false }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [inboxState, setInboxState] = useState(() => chatListController.getChatInboxState());
  const [activeFilter, setActiveFilter] = useState<InboxFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [serverThreads, setServerThreads] = useState<ChatThread[] | null>(null);
  const [loadingFilter, setLoadingFilter] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedThread, setSelectedThread] = useState<ChatThread | null>(null);

  const canGoBack = !isTab && (navigation?.canGoBack?.() ?? false);
  const { chats, unreadChatCount } = inboxState;

  useEffect(() => {
    setInboxState(chatListController.getChatInboxState());
    return chatListController.subscribeChatInboxState(setInboxState);
  }, []);

  useEffect(() => {
    let active = true;
    const isDefault = activeFilter === 'all' && !searchQuery.trim();
    if (isDefault) {
      setServerThreads(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoadingFilter(true);
      try {
        const res = await chatListController.fetchChats({
          filter: activeFilter,
          q: searchQuery.trim(),
        });
        if (active) setServerThreads(res);
      } finally {
        if (active) setLoadingFilter(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeFilter, searchQuery]);

  const visibleChats = useMemo(() => {
    const source = serverThreads ?? chats;
    const q = searchQuery.trim().toLowerCase();

    return source
      .filter(thread => {
        if (activeFilter === 'unread' && thread.unreadCount <= 0) return false;
        if (activeFilter === 'landlords' && !thread.isLandlord) return false;
        if (activeFilter === 'roommates' && thread.isLandlord) return false;

        if (q) {
          const hay = [
            thread.name,
            thread.propertyTitle,
            thread.locality,
            thread.roleLabel,
            thread.lastMessage,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
  }, [activeFilter, chats, searchQuery, serverThreads]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await chatListController.refreshInbox();
      if (activeFilter !== 'all' || searchQuery.trim()) {
        const res = await chatListController.fetchChats({
          filter: activeFilter,
          q: searchQuery.trim(),
        });
        setServerThreads(res);
      }
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <ScreenContainer surfaceBackground={false}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerLeft}>
            {canGoBack ? (
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                activeOpacity={0.75}
                style={[
                  styles.backBtn,
                  { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
                ]}
              >
                <Feather name="arrow-left" size={19} color={currentTheme.textPrimary} />
              </TouchableOpacity>
            ) : null}
            <Text style={[styles.title, { color: currentTheme.textPrimary }]}>Messages</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              if (unreadChatCount > 0) {
                setActiveFilter(prev => (prev === 'unread' ? 'all' : 'unread'));
              }
            }}
            onLongPress={() => {
              if (unreadChatCount > 0) chatListController.markAllThreadsRead();
            }}
            style={[styles.unreadPill, { backgroundColor: currentTheme.primarySoft }]}
          >
            <Text style={[styles.unreadPillText, { color: currentTheme.primary }]}>
              {unreadChatCount}
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={[styles.subtitle, { color: currentTheme.textSecondary }]}>
          A little closer to your next home.
        </Text>
      </View>

      <View
        style={[
          styles.searchCard,
          { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={[styles.searchLabel, { color: currentTheme.textSecondary }]}>
            Search conversations
          </Text>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Name or property"
            placeholderTextColor={currentTheme.textPrimary}
            returnKeyType="search"
            style={[styles.searchInput, { color: currentTheme.textPrimary }]}
          />
        </View>
        {loadingFilter ? (
          <ActivityIndicator size="small" color={currentTheme.primary} />
        ) : searchQuery.length > 0 ? (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Feather name="x" size={19} color={currentTheme.textSecondary} />
          </TouchableOpacity>
        ) : (
          <Feather name="search" size={20} color={currentTheme.primary} />
        )}
      </View>

      <View style={styles.filterRow}>
        {FILTER_OPTIONS.map(opt => {
          const active = activeFilter === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              activeOpacity={0.85}
              onPress={() => setActiveFilter(opt.key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? currentTheme.primary : currentTheme.surface,
                  borderColor: active ? currentTheme.primary : currentTheme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color: active ? currentTheme.white : currentTheme.textSecondary,
                    fontFamily: active ? FontFamily.semiBold : FontFamily.medium,
                  },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={currentTheme.primary}
            colors={[currentTheme.primary]}
          />
        }
      >
        {visibleChats.length === 0 ? (
          <StateFeedbackView
            tone="primary"
            icon={<Feather name="message-circle" size={32} color={currentTheme.white} />}
            title={
              searchQuery.trim() || activeFilter !== 'all'
                ? 'No matching conversations'
                : 'No conversations yet'
            }
            description={
              searchQuery.trim() || activeFilter !== 'all'
                ? 'Try clearing your search or switching conversation filters.'
                : 'Message a verified landlord from any property card or connect with a compatible roommate.'
            }
            primaryActionLabel={
              searchQuery.trim() || activeFilter !== 'all' ? 'Show All Chats' : 'Browse listings'
            }
            onPrimaryAction={() => {
              if (searchQuery.trim() || activeFilter !== 'all') {
                setSearchQuery('');
                setActiveFilter('all');
              } else {
                navigation.goBack();
              }
            }}
          />
        ) : (
          <View>
            {visibleChats.map((thread, idx) => {
              const hasUnread = thread.unreadCount > 0;
              const isHighlightedAvatar = idx === 0 && hasUnread;

              return (
                <AnimatedEntrance key={thread.id} index={idx}>
                  <TouchableOpacity
                    activeOpacity={0.78}
                    onPress={() => {
                      chatListController.markThreadRead(thread.id);
                      navigation.navigate('chatRoom', { threadId: thread.id });
                    }}
                    onLongPress={() => setSelectedThread(thread)}
                    style={[
                      styles.threadRow,
                      { borderBottomColor: currentTheme.border },
                      idx === visibleChats.length - 1 && { borderBottomWidth: 0 },
                    ]}
                  >
                    <View
                      style={[
                        styles.avatarCircle,
                        {
                          backgroundColor: isHighlightedAvatar
                            ? currentTheme.primary
                            : currentTheme.primarySoft,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.avatarInitial,
                          {
                            color: isHighlightedAvatar
                              ? currentTheme.white
                              : currentTheme.primary,
                          },
                        ]}
                      >
                        {getInitial(thread.name)}
                      </Text>
                    </View>

                    <View style={styles.rowBody}>
                      <View style={styles.rowTop}>
                        <View style={styles.nameWrap}>
                          <Text
                            style={[styles.name, { color: currentTheme.textPrimary }]}
                            numberOfLines={1}
                          >
                            {thread.name}
                          </Text>
                          {thread.isPinned ? (
                            <MaterialCommunityIcons
                              name="pin"
                              size={13}
                              color={currentTheme.primary}
                            />
                          ) : null}
                        </View>
                        <Text
                          style={[
                            styles.time,
                            {
                              color: hasUnread
                                ? currentTheme.primary
                                : currentTheme.textSecondary,
                              fontFamily: hasUnread ? FontFamily.semiBold : FontFamily.regular,
                            },
                          ]}
                        >
                          {thread.lastTimestamp}
                        </Text>
                      </View>

                      <Text
                        style={[styles.roleLine, { color: currentTheme.textSecondary }]}
                        numberOfLines={1}
                      >
                        {getSubtitleText(thread)}
                      </Text>

                      <View style={styles.previewRow}>
                        <Text
                          style={[
                            styles.preview,
                            {
                              color: hasUnread
                                ? currentTheme.textPrimary
                                : currentTheme.textSecondary,
                            },
                          ]}
                          numberOfLines={2}
                        >
                          {getPreviewText(thread)}
                        </Text>

                        {hasUnread ? (
                          <View
                            style={[
                              styles.unreadBadge,
                              { backgroundColor: currentTheme.primary },
                            ]}
                          >
                            <Text style={[styles.unreadText, { color: currentTheme.white }]}>
                              {thread.unreadCount}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  </TouchableOpacity>
                </AnimatedEntrance>
              );
            })}
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.safetyBanner,
          { backgroundColor: currentTheme.primarySoft },
        ]}
      >
        <MaterialCommunityIcons
          name="shield-check-outline"
          size={22}
          color={currentTheme.primary}
        />
        <Text style={[styles.safetyText, { color: currentTheme.primary }]}>
          Keep your conversations on RentWise.{'\n'}Never pay before viewing a property.
        </Text>
      </View>

      <CustomModalDialog
        visible={Boolean(selectedThread)}
        onClose={() => setSelectedThread(null)}
        onConfirm={() => {
          if (selectedThread) {
            chatListController.togglePinThread(selectedThread.id);
            setSelectedThread(null);
          }
        }}
        title={selectedThread?.name || 'Conversation'}
        message={
          selectedThread?.isPinned
            ? 'Unpin this conversation from the top of your inbox?'
            : 'Pin this conversation to keep it at the top of your inbox?'
        }
        confirmLabel={selectedThread?.isPinned ? 'Unpin Chat' : 'Pin Chat'}
        cancelLabel="Cancel"
        icon={
          <MaterialCommunityIcons
            name={selectedThread?.isPinned ? 'pin-off-outline' : 'pin-outline'}
            size={24}
            color={currentTheme.primary}
          />
        }
      />
    </ScreenContainer>
  );
};

export default ChatListScreen;
