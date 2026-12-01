import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import {
  AnimatedEntrance,
  BadgeTag,
  PropertyCard,
  ScreenContainer,
  SectionCard,
} from '../../components';
import * as exploreController from './exploreController';
import styles from './stylesheet';

const ExploreScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [state, setState] = useState(() => exploreController.getExploreState());

  useEffect(() => {
    setState(exploreController.getExploreState());
    return exploreController.subscribeExploreState(setState);
  }, []);

  const { properties, savedIds, compareIds } = state;

  const collections = [
    {
      title: 'Top Rent Score (85+)',
      sub: 'Best value & verified reviews',
      icon: 'brain',
      onPress: () => {
        exploreController.updateFilters({ quickChip: 'Verified Only' });
        exploreController.switchTab('Home');
      },
    },
    {
      title: 'Zero Security Deposit',
      sub: 'Keep ₹15k–₹25k in your bank',
      icon: 'cash-check',
      onPress: () => {
        exploreController.updateFilters({ quickChip: 'No Deposit' });
        exploreController.switchTab('Home');
      },
    },
    {
      title: 'Roommate Matching',
      sub: 'Find 85%+ compatible flatmates',
      icon: 'account-group-outline',
      onPress: () => navigation.navigate('roommateMatching'),
    },
    {
      title: 'Smart Alerts',
      sub: 'Price drops & vacancies',
      icon: 'bell-ring-outline',
      onPress: () => navigation.navigate('notifications'),
    },
  ];

  const featured = [...properties].sort((a, b) => b.rentScore - a.rentScore).slice(0, 2);

  return (
    <ScreenContainer
      title="Explore"
      subtitle="Curated collections & smart tools"
      scrollable
      rightAction={
        <TouchableOpacity
          onPress={() => navigation.navigate('saved')}
          accessibilityLabel="Saved properties"
          style={[
            styles.savedHeaderBtn,
            { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
          ]}
        >
          <Feather name="heart" size={18} color={currentTheme.textPrimary} />
          {savedIds.length > 0 ? (
            <View
              style={[
                styles.savedBadge,
                { backgroundColor: currentTheme.primary, borderColor: currentTheme.surface },
              ]}
            >
              <Text style={[styles.savedBadgeText, { color: currentTheme.white }]}>
                {savedIds.length > 9 ? '9+' : savedIds.length}
              </Text>
            </View>
          ) : null}
        </TouchableOpacity>
      }
    >
      <AnimatedEntrance index={0}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('search')}
          style={[
            styles.searchTrigger,
            { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
          ]}
        >
          <Feather name="search" size={18} color={currentTheme.primary} />
          <Text style={[styles.searchText, { color: currentTheme.textSecondary }]}>
            Search landmarks, IT hubs, metro stations...
          </Text>
        </TouchableOpacity>
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={styles.grid}>
        {collections.map(col => (
          <TouchableOpacity
            key={col.title}
            activeOpacity={0.85}
            onPress={col.onPress}
            style={[
              styles.colCard,
              { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
            ]}
          >
            <View style={[styles.colIcon, { backgroundColor: currentTheme.primarySoft }]}>
              <MaterialCommunityIcons name={col.icon} size={22} color={currentTheme.primary} />
            </View>
            <Text style={[styles.colTitle, { color: currentTheme.textPrimary }]}>{col.title}</Text>
            <Text style={[styles.colSub, { color: currentTheme.textSecondary }]}>{col.sub}</Text>
          </TouchableOpacity>
        ))}
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 18 }}>
        <SectionCard title="VERIFIED HIGHLIGHTS" rightLabel="Sorted by Rent Score">
          <View style={styles.badgeLine}>
            <BadgeTag label="Walkthrough Video Checked" tone="success" />
            <BadgeTag label="True Cost Audited" tone="primary" />
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <View style={{ marginTop: 14 }}>
        {featured.map((prop, idx) => (
          <AnimatedEntrance key={prop.id} index={idx + 3}>
            <PropertyCard
              property={prop}
              isSaved={savedIds.includes(prop.id)}
              onToggleSave={() => exploreController.toggleSaved(prop.id)}
              isCompared={compareIds.includes(prop.id)}
              onToggleCompare={() => exploreController.toggleCompare(prop.id)}
              onPress={() => navigation.navigate('listingDetail', { propertyId: prop.id })}
            />
          </AnimatedEntrance>
        ))}
      </View>
    </ScreenContainer>
  );
};

export default ExploreScreen;
