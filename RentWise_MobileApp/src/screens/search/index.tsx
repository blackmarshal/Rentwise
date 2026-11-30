import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { POPULAR_AREAS } from '../../data/mockData';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomInput,
  ScreenContainer,
  SelectableChip,
} from '../../components';

const SearchScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const {
    searchQuery,
    setSearchQuery,
    recentSearches,
    addRecentSearch,
    updatePreferences,
    setActiveTab,
  } = useAppState();
  const [draft, setDraft] = useState(searchQuery);

  const suggestions = POPULAR_AREAS.filter(
    area =>
      !draft.trim() ||
      area.name.toLowerCase().includes(draft.toLowerCase()) ||
      area.subtitle.toLowerCase().includes(draft.toLowerCase())
  );

  const applySearch = (term: string) => {
    setSearchQuery(term);
    if (term.trim()) {
      addRecentSearch(term);
      updatePreferences({ targetArea: term });
    }
    setActiveTab('Home');
    navigation.goBack();
  };

  return (
    <ScreenContainer
      title="Search hyperlocal"
      subtitle="Society, street, landmark or metro station"
      onBack={() => navigation.goBack()}
      scrollable
      keyboardAware
      rightAction={
        draft ? (
          <TouchableOpacity onPress={() => { setDraft(''); setSearchQuery(''); }}>
            <Text style={[styles.clearText, { color: currentTheme.primary }]}>Clear</Text>
          </TouchableOpacity>
        ) : null
      }
    >
      <AnimatedEntrance index={0}>
        <CustomInput
          inputType="Search"
          autoFocus
          value={draft}
          onChangeText={setDraft}
          placeholder="e.g. Baner, Infosys BTP, Wakad..."
          isCancelButtonVisibleWithoutFocus
          CancelButtonPressed={() => navigation.goBack()}
        />
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={styles.voiceRow}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => applySearch('Baner')}
          style={[
            styles.voiceBtn,
            { backgroundColor: currentTheme.primarySoft, borderColor: currentTheme.primary },
          ]}
        >
          <Feather name="mic" size={16} color={currentTheme.primary} />
          <Text style={[styles.voiceText, { color: currentTheme.primary }]}>
            Voice shortcut: "PG near Baner High Street"
          </Text>
        </TouchableOpacity>
      </AnimatedEntrance>

      {recentSearches.length > 0 ? (
        <AnimatedEntrance index={2}>
          <Text style={[styles.sectionLabel, { color: currentTheme.textSecondary }]}>
            RECENT SEARCHES
          </Text>
          <View style={styles.chipWrap}>
            {recentSearches.map(term => (
              <SelectableChip
                key={term}
                label={term}
                selected={searchQuery === term}
                icon={<Feather name="clock" size={13} color={currentTheme.textSecondary} />}
                onPress={() => applySearch(term)}
              />
            ))}
          </View>
        </AnimatedEntrance>
      ) : null}

      <AnimatedEntrance index={3}>
        <Text style={[styles.sectionLabel, { color: currentTheme.textSecondary }]}>
          HYPERLOCAL SUGGESTIONS
        </Text>
        <View style={{ gap: 10 }}>
          {suggestions.map(area => (
            <TouchableOpacity
              key={area.name}
              activeOpacity={0.85}
              onPress={() => applySearch(area.name.split(',')[0])}
              style={[
                styles.suggestionCard,
                { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
              ]}
            >
              <View style={[styles.pinCircle, { backgroundColor: currentTheme.primarySoft }]}>
                <MaterialCommunityIcons name="map-marker-radius" size={20} color={currentTheme.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.areaName, { color: currentTheme.textPrimary }]}>
                  {area.name}
                </Text>
                <Text style={[styles.areaSub, { color: currentTheme.textSecondary }]}>
                  {area.subtitle}
                </Text>
              </View>
              <BadgeTag label={`${area.listingsCount} PGs`} tone="primary" />
            </TouchableOpacity>
          ))}
        </View>
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  clearText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  voiceRow: {
    marginTop: 12,
  },
  voiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  voiceText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  sectionLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    letterSpacing: 0.7,
    marginTop: 22,
    marginBottom: 10,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  pinCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  areaName: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
  },
  areaSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
});

export default SearchScreen;
