import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  AnimatedProgressBar,
  Avatar,
  BadgeTag,
  CustomButton,
  CustomToggle,
  ScreenContainer,
  SectionCard,
  SelectableChip,
  formatINR,
} from '../../components';

const RoommateMatchingScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { roommates, toggleConnectRoommate, user, updateUser } = useAppState();
  const [minMatch, setMinMatch] = useState<60 | 80>(60);

  const visibleMatches = roommates.filter(r => r.compatibility >= minMatch);

  return (
    <ScreenContainer
      title="Roommate Matching"
      subtitle="Lifestyle-aligned co-living partners"
      onBack={() => navigation.goBack()}
      scrollable
    >
      <AnimatedEntrance index={0}>
        <SectionCard title="PRIVACY & MATCH THRESHOLD">
          <View style={styles.privacyRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.privTitle, { color: currentTheme.textPrimary }]}>
                Visible to verified users only
              </Text>
              <Text style={[styles.privSub, { color: currentTheme.textSecondary }]}>
                Hide your profile anytime once you finalize a flatmate
              </Text>
            </View>
            <CustomToggle
              value={user.roommateVerifiedOnly}
              onValueChange={val => updateUser({ roommateVerifiedOnly: val })}
            />
          </View>
          <View style={styles.filterRow}>
            <SelectableChip
              label="60%+ Match"
              selected={minMatch === 60}
              onPress={() => setMinMatch(60)}
            />
            <SelectableChip
              label="80%+ Top Matches"
              selected={minMatch === 80}
              onPress={() => setMinMatch(80)}
            />
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <View style={{ gap: 14, marginTop: 14 }}>
        {visibleMatches.map((rm, index) => (
          <AnimatedEntrance key={rm.id} index={index + 1}>
            <SectionCard>
              <View style={styles.profileTop}>
                <Avatar name={rm.name} size={52} verified={rm.verified} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: currentTheme.textPrimary }]}>
                    {rm.name}, {rm.age}
                  </Text>
                  <Text style={[styles.prof, { color: currentTheme.textSecondary }]}>
                    {rm.profession}
                  </Text>
                  <Text style={[styles.budget, { color: currentTheme.primary }]}>
                    {rm.targetArea} · {formatINR(rm.budgetMin)}–{formatINR(rm.budgetMax)}
                  </Text>
                </View>
                <BadgeTag
                  label={`${rm.compatibility}% Match`}
                  tone={rm.compatibility >= 85 ? 'success' : 'primary'}
                />
              </View>

              <View style={{ marginTop: 12 }}>
                <AnimatedProgressBar
                  progress={rm.compatibility / 100}
                  height={6}
                  color={rm.compatibility >= 85 ? currentTheme.success : currentTheme.primary}
                />
              </View>

              <Text style={[styles.bio, { color: currentTheme.textSecondary }]}>{rm.bio}</Text>

              <View style={styles.tagsRow}>
                {rm.tags.map(tag => (
                  <BadgeTag key={tag} label={tag} tone="neutral" />
                ))}
              </View>

              <View style={styles.actionsRow}>
                <View style={{ flex: 1 }}>
                  <CustomButton
                    title={rm.connected ? 'Connected' : 'Connect'}
                    variant={rm.connected ? 'secondary' : 'primary'}
                    size="sm"
                    onPressFunction={() => toggleConnectRoommate(rm.id)}
                    icon={
                      <MaterialCommunityIcons
                        name={rm.connected ? 'check' : 'account-plus-outline'}
                        size={16}
                        color={rm.connected ? currentTheme.primary : currentTheme.white}
                      />
                    }
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <CustomButton
                    title="Message"
                    variant="outline"
                    size="sm"
                    onPressFunction={() => navigation.navigate('chatRoom', { threadId: 'chat-2' })}
                    icon={<Feather name="message-circle" size={15} color={currentTheme.primary} />}
                  />
                </View>
              </View>
            </SectionCard>
          </AnimatedEntrance>
        ))}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  privTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  privSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
  },
  prof: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  budget: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    marginTop: 3,
  },
  bio: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
});

export default RoommateMatchingScreen;
