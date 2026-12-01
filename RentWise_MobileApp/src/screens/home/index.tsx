import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FilterState, Property } from '../../types';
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
import * as homeController from './homeController';
import styles from './stylesheet';

const QUICK_CHIPS: FilterState['quickChip'][] = [
  'All',
  'Move-in Ready',
  'No Deposit',
  'Food Included',
  'Verified Only',
];

const HomeFeedScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [homeState, setHomeState] = useState(() => homeController.getHomeState());
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const [mapMode, setMapMode] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setHomeState(homeController.getHomeState());
    return homeController.subscribeHomeState(setHomeState);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await homeController.refreshHomeFeed();
    } finally {
      setRefreshing(false);
    }
  };

  const {
    user,
    preferences,
    filteredProperties,
    filters,
    searchQuery,
    savedIds,
    compareIds,
    unreadNotifications,
  } = homeState;

  const activeFilterCount =
    (filters.amenities.length > 0 ? 1 : 0) +
    (filters.foodPolicy !== 'Any' ? 1 : 0) +
    (filters.depositTerm !== 'Any' ? 1 : 0) +
    (filters.roomTypes.length > 0 ? 1 : 0) +
    (filters.moveInReadiness !== 'Any' ? 1 : 0);

  const firstName = user.name.split(' ')[0] || 'there';

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);
  const compareSet = useMemo(() => new Set(compareIds), [compareIds]);

  const listHeader = (
    <View>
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
                onPress={() => navigation.navigate('saved')}
                accessibilityLabel="Saved properties"
                style={[
                  styles.iconCircle,
                  { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
                ]}
              >
                <Feather name="heart" size={19} color={currentTheme.textPrimary} />
                {savedIds.length > 0 ? (
                  <View
                    style={[
                      styles.headerBadge,
                      { backgroundColor: currentTheme.primary, borderColor: currentTheme.surface },
                    ]}
                  >
                    <Text style={[styles.headerBadgeText, { color: currentTheme.white }]}>
                      {savedIds.length > 9 ? '9+' : savedIds.length}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => navigation.navigate('notifications')}
                accessibilityLabel="Notifications"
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
                onPress={() => homeController.updateFilters({ quickChip: chip })}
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
      </View>
    </View>
  );

  const renderPropertyItem = useCallback(
    ({ item, index }: { item: Property; index: number }) => (
      <View style={{ paddingHorizontal: 16 }}>
        <AnimatedEntrance index={index}>
          <PropertyCard
            property={item}
            isSaved={savedSet.has(item.id)}
            onToggleSave={() => homeController.toggleSavedProperty(item.id)}
            isCompared={compareSet.has(item.id)}
            onToggleCompare={() => homeController.toggleCompareProperty(item.id)}
            onPress={() => navigation.navigate('listingDetail', { propertyId: item.id })}
          />
        </AnimatedEntrance>
      </View>
    ),
    [compareSet, navigation, savedSet]
  );

  return (
    <ScreenContainer noHorizontalPadding>
      <FlatList
        data={mapMode ? [] : filteredProperties}
        keyExtractor={item => item.id}
        renderItem={renderPropertyItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          filteredProperties.length === 0 ? (
            <View style={{ paddingHorizontal: 16 }}>
              <SectionCard style={{ paddingVertical: 28 }}>
                <StateFeedbackView
                  tone="warning"
                  icon={<Feather name="search" size={32} color={currentTheme.white} />}
                  title="No matching listings"
                  description="No verified listings match all current filters. Try resetting filters or widening your budget."
                  primaryActionLabel="Reset filters"
                  onPrimaryAction={homeController.resetFilters}
                  secondaryActionLabel="Open empty state preview"
                  onSecondaryAction={() => navigation.navigate('emptyState')}
                />
              </SectionCard>
            </View>
          ) : mapMode ? (
            <View style={{ paddingHorizontal: 16, gap: 12 }}>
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
          ) : null
        }
        showsVerticalScrollIndicator={false}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={5}
        removeClippedSubviews
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={currentTheme.primary}
            colors={[currentTheme.primary]}
          />
        }
        contentContainerStyle={{ paddingBottom: compareIds.length > 0 ? 96 : 24 }}
      />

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
              onPressFunction={() => homeController.switchTab('Compare')}
            />
          </View>
        </View>
      ) : null}

      <FilterSheetModal
        visible={filterSheetVisible}
        onClose={() => setFilterSheetVisible(false)}
        filters={filters}
        onApply={homeController.updateFilters}
        resultCount={filteredProperties.length}
      />
    </ScreenContainer>
  );
};

export default HomeFeedScreen;
