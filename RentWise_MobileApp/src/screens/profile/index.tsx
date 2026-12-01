import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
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
import * as profileController from './profileController';
import styles from './stylesheet';

const ProfileScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [state, setState] = useState(() => profileController.getProfileState());

  useEffect(() => {
    setState(profileController.getProfileState());
    return profileController.subscribeProfileState(setState);
  }, []);

  const { user, preferences, savedIds, bookings } = state;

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
            <Avatar
              name={user.name}
              size={62}
              verified={user.verified}
              imageUri={user.profilePhoto}
            />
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
          onPress={() => navigation.navigate('saved')}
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

export default ProfileScreen;
