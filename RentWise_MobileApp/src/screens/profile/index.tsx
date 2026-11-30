import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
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
  InfoRow,
  ScreenContainer,
  SectionCard,
} from '../../components';

const ProfileScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { user, preferences, savedIds, bookings, setActiveTab } = useAppState();

  const completeness = Math.min(
    1,
    [user.name, user.phone, user.email, user.city, user.profession, user.bio].filter(Boolean).length / 6
  );

  return (
    <ScreenContainer
      title="Profile"
      subtitle="Identity & Tenant Reputation"
      scrollable
      rightAction={
        <TouchableOpacity
          onPress={() => navigation.navigate('settings')}
          style={[
            styles.iconBtn,
            { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
          ]}
        >
          <Feather name="settings" size={19} color={currentTheme.textPrimary} />
        </TouchableOpacity>
      }
    >
      <AnimatedEntrance index={0}>
        <SectionCard>
          <View style={styles.identityRow}>
            <Avatar name={user.name} size={62} verified={user.verified} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: currentTheme.textPrimary }]}>{user.name}</Text>
              <Text style={[styles.sub, { color: currentTheme.textSecondary }]}>
                +91 {user.phone} · {user.city}
              </Text>
              <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
                <BadgeTag label="Phone Verified" tone="success" />
                <BadgeTag label={`Score ${user.reputationScore}`} tone="primary" />
              </View>
            </View>
          </View>

          <View style={styles.compBox}>
            <View style={styles.compHead}>
              <Text style={[styles.compLabel, { color: currentTheme.textSecondary }]}>
                Profile completeness
              </Text>
              <Text style={[styles.compPct, { color: currentTheme.primary }]}>
                {Math.round(completeness * 100)}%
              </Text>
            </View>
            <AnimatedProgressBar progress={completeness} height={7} />
          </View>

          <View style={{ marginTop: 14 }}>
            <CustomButton
              title="Edit Profile & Lifestyle"
              variant="outline"
              size="sm"
              onPressFunction={() => navigation.navigate('editProfile')}
            />
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={styles.statsGrid}>
        <TouchableOpacity
          onPress={() => setActiveTab('Saved')}
          style={[
            styles.statCard,
            { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
          ]}
        >
          <Text style={[styles.statVal, { color: currentTheme.primary }]}>{savedIds.length}</Text>
          <Text style={[styles.statLabel, { color: currentTheme.textSecondary }]}>Saved Homes</Text>
        </TouchableOpacity>

        <View
          style={[
            styles.statCard,
            { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
          ]}
        >
          <Text style={[styles.statVal, { color: currentTheme.success }]}>{bookings.length}</Text>
          <Text style={[styles.statLabel, { color: currentTheme.textSecondary }]}>Bookings</Text>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('roommateMatching')}
          style={[
            styles.statCard,
            { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
          ]}
        >
          <Text style={[styles.statVal, { color: currentTheme.warning }]}>
            {user.roommateVisible ? 'Active' : 'Hidden'}
          </Text>
          <Text style={[styles.statLabel, { color: currentTheme.textSecondary }]}>Roommate</Text>
        </TouchableOpacity>
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 14 }}>
        <SectionCard title="TENANT REPUTATION & PREFERENCES">
          <InfoRow label="Profession" value={user.profession} />
          <InfoRow label="Target Area" value={preferences.targetArea} />
          <InfoRow
            label="Lifestyle"
            value={`${preferences.sleepSchedule} · ${preferences.diet} · ${preferences.workMode}`}
            showDivider={false}
          />
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={3} style={{ marginTop: 14 }}>
        <SectionCard title="WORKSPACE & TOOLS">
          <TouchableOpacity
            onPress={() => navigation.navigate('landlordDashboard')}
            style={[styles.menuItem, { borderBottomColor: currentTheme.border }]}
          >
            <MaterialCommunityIcons name="office-building-cog" size={20} color={currentTheme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: currentTheme.textPrimary }]}>
                Landlord Dashboard
              </Text>
              <Text style={[styles.menuSub, { color: currentTheme.textSecondary }]}>
                Manage properties, rent reminders & tenants
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={currentTheme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('notifications')}
            style={[styles.menuItem, { borderBottomColor: currentTheme.border }]}
          >
            <Feather name="bell" size={19} color={currentTheme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: currentTheme.textPrimary }]}>
                Smart Alerts & Price Drops
              </Text>
              <Text style={[styles.menuSub, { color: currentTheme.textSecondary }]}>
                View notifications & alert preferences
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={currentTheme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('settings')}
            style={[styles.menuItem, { borderBottomWidth: 0 }]}
          >
            <Feather name="sliders" size={19} color={currentTheme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: currentTheme.textPrimary }]}>
                App Settings & Theme
              </Text>
              <Text style={[styles.menuSub, { color: currentTheme.textSecondary }]}>
                Dark/Light mode, privacy, language & sign out
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={currentTheme.textSecondary} />
          </TouchableOpacity>
        </SectionCard>
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
  },
  sub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    marginTop: 2,
  },
  compBox: {
    marginTop: 16,
  },
  compHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  compLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  compPct: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  statVal: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18,
  },
  statLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    marginTop: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  menuTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  menuSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
});

export default ProfileScreen;
