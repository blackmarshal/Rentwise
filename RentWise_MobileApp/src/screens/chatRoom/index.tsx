import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import {
  AnimatedEntrance,
  CustomModalDialog,
  ScreenContainer,
  SelectableChip,
} from '../../components';
import * as chatRoomController from './chatRoomController';
import styles from './stylesheet';

const QUICK_REPLIES = [
  'Is this still available?',
  'Can I schedule a visit?',
  'What is the electricity charge?',
];

const ChatRoomScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const routeThreadId = route?.params?.threadId;
  const [thread, setThread] = useState(() => chatRoomController.getThread(routeThreadId));
  const [draft, setDraft] = useState('');
  const [reportVisible, setReportVisible] = useState(false);

  useEffect(() => {
    setThread(chatRoomController.getThread(routeThreadId));
    return chatRoomController.subscribeThread(routeThreadId, setThread);
  }, [routeThreadId]);

  const handleSend = (text?: string) => {
    const payload = (text ?? draft).trim();
    if (!payload || !thread) return;
    chatRoomController.sendMessage(thread.id, payload);
    if (!text) setDraft('');
  };

  return (
    <ScreenContainer
      title={thread.name}
      subtitle={thread.propertyTitle || thread.roleLabel}
      onBack={() => navigation.goBack()}
      keyboardAware
      rightAction={
        <TouchableOpacity
          onPress={() => setReportVisible(true)}
          style={[
            styles.reportBtn,
            { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
          ]}
        >
          <Feather name="flag" size={16} color={currentTheme.textSecondary} />
        </TouchableOpacity>
      }
      footer={
        <View style={{ gap: 10 }}>
          {thread.isLandlord ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {QUICK_REPLIES.map(reply => (
                <SelectableChip
                  key={reply}
                  label={reply}
                  selected={false}
                  onPress={() => handleSend(reply)}
                />
              ))}
            </ScrollView>
          ) : null}

          <View style={styles.inputRow}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Write a message..."
              placeholderTextColor={currentTheme.textSecondary}
              style={[
                styles.input,
                {
                  backgroundColor: currentTheme.background,
                  borderColor: currentTheme.border,
                  color: currentTheme.textPrimary,
                },
              ]}
            />
            <TouchableOpacity
              onPress={() => handleSend()}
              style={[styles.sendBtn, { backgroundColor: currentTheme.primary }]}
            >
              <Feather name="send" size={18} color={currentTheme.white} />
            </TouchableOpacity>
          </View>
        </View>
      }
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.messagesList}
      >
        {thread.messages.map((msg, idx) => {
          const isMe = msg.sender === 'me';
          return (
            <AnimatedEntrance
              key={msg.id}
              index={idx}
              style={[styles.bubbleWrap, isMe ? styles.meAlign : styles.otherAlign]}
            >
              <View
                style={[
                  styles.bubble,
                  {
                    backgroundColor: isMe ? currentTheme.primary : currentTheme.surface,
                    borderColor: isMe ? currentTheme.primary : currentTheme.border,
                    borderWidth: isMe ? 0 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.msgText,
                    { color: isMe ? currentTheme.white : currentTheme.textPrimary },
                  ]}
                >
                  {msg.text}
                </Text>
                <Text
                  style={[
                    styles.msgTime,
                    {
                      color: isMe ? 'rgba(255,255,255,0.75)' : currentTheme.textSecondary,
                    },
                  ]}
                >
                  {msg.timestamp} {isMe && msg.read ? '· Read' : ''}
                </Text>
              </View>
            </AnimatedEntrance>
          );
        })}
      </ScrollView>

      <CustomModalDialog
        visible={reportVisible}
        onClose={() => setReportVisible(false)}
        onConfirm={async () => {
          await chatRoomController.flagChatThread(thread.id).catch(() => {});
          setReportVisible(false);
        }}
        title="Safety & Moderation"
        message="RentWise automatically screens for spam and advance-payment fraud. Would you like to flag this conversation for safety review?"
        confirmLabel="Flag Chat"
        cancelLabel="Cancel"
        danger
        icon={<Feather name="shield" size={24} color={currentTheme.error} />}
      />
    </ScreenContainer>
  );
};

export default ChatRoomScreen;
