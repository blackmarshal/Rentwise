import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  CustomModalDialog,
  ScreenContainer,
  SelectableChip,
} from '../../components';

const QUICK_REPLIES = [
  'Is this still available?',
  'Can I schedule a visit?',
  'What is the electricity charge?',
];

const ChatRoomScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { chats, sendMessage } = useAppState();
  const threadId = route?.params?.threadId || chats[0]?.id;
  const thread = chats.find(c => c.id === threadId) || chats[0];

  const [draft, setDraft] = useState('');
  const [reportVisible, setReportVisible] = useState(false);

  const handleSend = (text?: string) => {
    const payload = (text ?? draft).trim();
    if (!payload) return;
    sendMessage(thread.id, payload);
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
        onConfirm={() => setReportVisible(false)}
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

const styles = StyleSheet.create({
  reportBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesList: {
    paddingVertical: 14,
    gap: 10,
  },
  bubbleWrap: {
    width: '100%',
    flexDirection: 'row',
  },
  meAlign: {
    justifyContent: 'flex-end',
  },
  otherAlign: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  msgText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  msgTime: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    marginTop: 5,
    textAlign: 'right',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ChatRoomScreen;
