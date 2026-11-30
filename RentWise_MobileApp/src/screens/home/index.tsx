import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import { FilterState } from '../../types';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomButton,
  FilterSheetModal,
  PropertyCard,
  RentScoreBadge,
  ScreenContainer,
  SectionCard,
  SelectableChip,
  StateFeedbackView,
  formatINR,
} from '../../components';

const QUICK_CHIPS: FilterState['quickChip'][] = [
  'All',
  'Move-in Ready',
  'No Deposit',
  'Food Included',
  'Verified Only',
];

const HomeFeedScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const {
    user,
    preferences,
    filteredProperties,
    filters,
    updateFilters,
    resetFilters,
    searchQuery,
    savedIds,
    toggleSaved,
    compareIds,
    toggleCompare,
    notifications,
    setActiveTab,
  } = useAppState();

  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const [mapMode, setMapMode] = useState(false);

  const unreadNotifications = notifications.filter(n => n.unread).length;
  const activeFilterCount =
    (filters.amenities.length > 0 ? 1 : 0) +
    (filters.foodPolicy !== 'Any' ? 1 : 0) +
    (filters.depositTerm !== 'Any' ? 1 : 0) +
    (filters.roomTypes.length > 0 ? 1 : 0) +
    (filters.moveInReadiness !== 'Any' ? 1 : 0);

  const firstName = user.name.split(' ')[0] || 'there';

  return (
    <ScreenContainer noHorizontalPadding>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: compareIds.length > 0 ? 96 : 24 }}
      >
        <View style={styles.headerBlock}>
          <AnimatedEntrance index={0}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.greeting, { color: currentTheme.textPrimary }]}>
                  Hi, {firstName}
                </Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('search')}
                  style={styles.locationPill}
                >
                  <Feather name="map-pin" size={14} color={currentTheme.primary} />
                  <Text style={[styles.locationText, { color: currentTheme.textSecondary }]} numberOfLines={1}>
                    {searchQuery || preferences.targetArea} · {preferences.commuteRadiusKm}km radius
                  </Text>
                  <Feather name="chevron-down" size={14} color={currentTheme.primary} />
                </TouchableOpacity>
              </View>

              <View style={styles.headerActions}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('chatList')}
                  style={[
                    styles.iconCircle,
                    { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
                  ]}
                >
                  <Feather name="message-circle" size={19} color={currentTheme.textPrimary} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => navigation.navigate('notifications')}
                  style={[
                    styles.iconCircle,
                    { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
                  ]}
                >
                  <Feather name="bell" size={19} color={currentTheme.textPrimary} />
                  {unreadNotifications > 0 ? (
                    <View style={[styles.notifDot, { backgroundColor: currentTheme.error }]} />
                  ) : null}
                </TouchableOpacity>
              </View>
            </View>
          </AnimatedEntrance>

          <AnimatedEntrance index={1} style={styles.searchBarRow}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => navigation.navigate('search')}
              style={[
                styles.fakeSearch,
                { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
              ]}
            >
              <Feather name="search" size={18} color={currentTheme.textSecondary} />
              <Text style={[styles.searchPlaceholder, { color: currentTheme.textSecondary }]} numberOfLines={1}>
                {searchQuery ? searchQuery : 'Search society, metro, IT park...'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setFilterSheetVisible(true)}
              style={[
                styles.filterButton,
                {
                  backgroundColor: activeFilterCount > 0 ? currentTheme.primary : currentTheme.surface,
                  borderColor: activeFilterCount > 0 ? currentTheme.primary : currentTheme.border,
                },
              ]}
            >
              <Feather
                name="sliders"
                size={18}
                color={activeFilterCount > 0 ? currentTheme.white : currentTheme.textPrimary}
              />
              {activeFilterCount > 0 ? (
                <Text style={[styles.filterCountText, { color: currentTheme.white }]}>
                  {activeFilterCount}
                </Text>
              ) : null}
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setMapMode(prev => !prev)}
              style={[
                styles.filterButton,
                {
                  backgroundColor: mapMode ? currentTheme.primarySoft : currentTheme.surface,
                  borderColor: mapMode ? currentTheme.primary : currentTheme.border,
                },
              ]}
            >
              <Feather
                name={mapMode ? 'list' : 'map'}
                size={18}
                color={mapMode ? currentTheme.primary : currentTheme.textPrimary}
              />
            </TouchableOpacity>
          </AnimatedEntrance>

          <AnimatedEntrance index={2}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsScroll}
            >
              {QUICK_CHIPS.map(chip => (
                <SelectableChip
                  key={chip}
                  label={chip}
                  selected={filters.quickChip === chip}
                  onPress={() => updateFilters({ quickChip: chip })}
                />
              ))}
            </ScrollView>
          </AnimatedEntrance>

          <AnimatedEntrance index={3} style={{ marginTop: 14 }}>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => navigation.navigate('roommateMatching')}
              style={[
                styles.roommateBanner,
                {
                  backgroundColor: currentTheme.primarySoft,
                  borderColor: currentTheme.primary,
                },
              ]}
            >
              <View style={[styles.bannerIcon, { backgroundColor: currentTheme.primary }]}>
                <MaterialCommunityIcons name="account-group" size={20} color={currentTheme.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.bannerTitle, { color: currentTheme.textPrimary }]}>
                  3 compatible roommates near {preferences.targetArea.split(',')[0]}
                </Text>
                <Text style={[styles.bannerSub, { color: currentTheme.textSecondary }]}>
                  Up to 92% lifestyle match · Tap to connect
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={currentTheme.primary} />
            </TouchableOpacity>
          </AnimatedEntrance>
        </View>

        <View style={styles.listSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>
              {mapMode ? 'Hyperlocal Map Pins' : 'Top Ranked by Rent Score'}
            </Text>
            <BadgeTag label={`${filteredProperties.length} verified`} tone="primary" />
          </View>

          {filteredProperties.length === 0 ? (
            <SectionCard style={{ paddingVertical: 28 }}>
              <StateFeedbackView
                tone="warning"
                icon={<Feather name="search" size={32} color={currentTheme.white} />}
                title="No matching listings"
                description="No verified listings match all current filters. Try resetting filters or widening your budget."
                primaryActionLabel="Reset filters"
                onPrimaryAction={resetFilters}
                secondaryActionLabel="Open empty state preview"
                onSecondaryAction={() => navigation.navigate('emptyState')}
              />
            </SectionCard>
          ) : mapMode ? (
            <View style={{ gap: 12 }}>
              <SectionCard title="GEOSPATIAL RADIUS VIEW" rightLabel={`${preferences.commuteRadiusKm} km`}>
                <View
                  style={[
                    styles.mapCanvas,
                    { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
                  ]}
                >
                  {filteredProperties.map((item, idx) => (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => navigation.navigate('listingDetail', { propertyId: item.id })}
                      style={[
                        styles.mapPinCard,
                        {
                          backgroundColor: currentTheme.surface,
                          borderColor: currentTheme.primary,
                        },
                      ]}
                    >
                      <RentScoreBadge score={item.rentScore} size={36} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.pinTitle, { color: currentTheme.textPrimary }]} numberOfLines={1}>
                          {idx + 1}. {item.title}
                        </Text>
                        <Text style={[styles.pinMeta, { color: currentTheme.textSecondary }]}>
                          {item.distanceKm} km · {item.commuteMinutes} min · {formatINR(item.cost.totalMonthlyOutgoing)}/mo
                        </Text>
                      </View>
                      <Feather name="arrow-up-right" size={16} color={currentTheme.primary} />
                    </TouchableOpacity>
                  ))}
                </View>
              </SectionCard>
            </View>
          ) : (
            filteredProperties.map((property, index) => (
              <AnimatedEntrance key={property.id} index={index}>
                <PropertyCard
                  property={property}
                  isSaved={savedIds.includes(property.id)}
                  onToggleSave={() => toggleSaved(property.id)}
                  isCompared={compareIds.includes(property.id)}
                  onToggleCompare={() => toggleCompare(property.id)}
                  onPress={() => navigation.navigate('listingDetail', { propertyId: property.id })}
                />
              </AnimatedEntrance>
            ))
          )}
        </View>
      </ScrollView>

      {compareIds.length > 0 ? (
        <View
          style={[
            styles.compareTray,
            { backgroundColor: currentTheme.surface, borderColor: currentTheme.primary },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.trayTitle, { color: currentTheme.textPrimary }]}>
              {compareIds.length} {compareIds.length === 1 ? 'property' : 'properties'} in Compare
            </Text>
            <Text style={[styles.traySub, { color: currentTheme.textSecondary }]}>
              Side-by-side Rent Score & True Cost check
            </Text>
          </View>
          <View style={{ width: 120 }}>
            <CustomButton
              title="Compare"
              size="sm"
              onPressFunction={() => setActiveTab('Compare')}
            />
          </View>
        </View>
      ) : null}

      <FilterSheetModal
        visible={filterSheetVisible}
        onClose={() => setFilterSheetVisible(false)}
        filters={filters}
        onApply={updateFilters}
        resultCount={filteredProperties.length}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerBlock: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    fontFamily: FontFamily.bold,
    fontSize: 24,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  locationText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  fakeSearch: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPlaceholder: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    flex: 1,
  },
  filterButton: {
    height: 48,
    minWidth: 48,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  filterCountText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
  },
  chipsScroll: {
    gap: 8,
    paddingTop: 12,
  },
  roommateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  bannerIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  bannerSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  listSection: {
    paddingHorizontal: 16,
    marginTop: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
  },
  mapCanvas: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  mapPinCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  pinTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  pinMeta: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  compareTray: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    elevation: 6,
  },
  trayTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
  },
  traySub: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    marginTop: 2,
  },
});

export default HomeFeedScreen;
