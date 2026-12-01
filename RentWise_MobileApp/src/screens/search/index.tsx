import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { POPULAR_AREAS } from '../../data/mockData';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomInput,
  ScreenContainer,
  SelectableChip,
} from '../../components';
import * as searchController from './searchController';
import styles from './stylesheet';

const SearchScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const initial = searchController.getSearchState();
  const [searchQuery, setSearchQueryState] = useState(initial.searchQuery);
  const [recentSearches, setRecentSearches] = useState(initial.recentSearches);
  const [draft, setDraft] = useState(initial.searchQuery);

  const suggestions = POPULAR_AREAS.filter(
    area =>
      !draft.trim() ||
      area.name.toLowerCase().includes(draft.toLowerCase()) ||
      area.subtitle.toLowerCase().includes(draft.toLowerCase())
  );

  const applySearch = (term: string) => {
    searchController.setSearchQuery(term);
    setSearchQueryState(term);
    if (term.trim()) {
      searchController.addRecentSearch(term);
      setRecentSearches(searchController.getSearchState().recentSearches);
      searchController.updateTargetArea(term);
    }
    searchController.switchToHomeTab();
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
          <TouchableOpacity
            onPress={() => {
              setDraft('');
              setSearchQueryState('');
              searchController.setSearchQuery('');
            }}
          >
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

export default SearchScreen;
