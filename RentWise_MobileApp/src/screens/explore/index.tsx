import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  BadgeTag,
  PropertyCard,
  ScreenContainer,
  SectionCard,
} from '../../components';

const ExploreScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const {
    properties,
    savedIds,
    toggleSaved,
    compareIds,
    toggleCompare,
    updateFilters,
    setActiveTab,
  } = useAppState();

  const collections = [
    {
      title: 'Top Rent Score (85+)',
      sub: 'Best value & verified reviews',
      icon: 'brain',
      onPress: () => {
        updateFilters({ quickChip: 'Verified Only' });
        setActiveTab('Home');
      },
    },
    {
      title: 'Zero Security Deposit',
      sub: 'Keep ₹15k–₹25k in your bank',
      icon: 'cash-check',
      onPress: () => {
        updateFilters({ quickChip: 'No Deposit' });
        setActiveTab('Home');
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
              onToggleSave={() => toggleSaved(prop.id)}
              isCompared={compareIds.includes(prop.id)}
              onToggleCompare={() => toggleCompare(prop.id)}
              onPress={() => navigation.navigate('listingDetail', { propertyId: prop.id })}
            />
          </AnimatedEntrance>
        ))}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  searchTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  searchText: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  colCard: {
    width: '48.5%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
  },
  colIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  colTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
  },
  colSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 3,
  },
  badgeLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});

export default ExploreScreen;
