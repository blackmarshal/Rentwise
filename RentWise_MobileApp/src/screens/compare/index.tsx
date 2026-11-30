import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import { Property } from '../../types';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomButton,
  ScreenContainer,
  SectionCard,
  StateFeedbackView,
  formatINR,
} from '../../components';

const CompareScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { properties, compareIds, toggleCompare, clearCompare, setActiveTab } = useAppState();

  const items: Property[] = compareIds
    .map(id => properties.find(p => p.id === id))
    .filter((p): p is Property => Boolean(p));

  if (items.length < 2) {
    return (
      <ScreenContainer
        title="Compare"
        subtitle="Side-by-side decision engine"
      >
        <StateFeedbackView
          tone="primary"
          icon={<MaterialCommunityIcons name="scale-balance" size={36} color={currentTheme.white} />}
          title="Select 2–3 properties"
          description="Tap 'Compare' on any listing card to evaluate true monthly cost, Rent Score, deposit, and commute side-by-side."
          primaryActionLabel="Browse listings"
          onPrimaryAction={() => setActiveTab('Home')}
        />
      </ScreenContainer>
    );
  }

  const rows: {
    label: string;
    getValue: (p: Property) => string;
    getWinnerId?: () => string;
  }[] = [
    {
      label: 'Rent Score',
      getValue: p => `${p.rentScore}/100`,
      getWinnerId: () => items.reduce((a, b) => (b.rentScore > a.rentScore ? b : a)).id,
    },
    {
      label: 'True Monthly Cost',
      getValue: p => formatINR(p.cost.totalMonthlyOutgoing),
      getWinnerId: () =>
        items.reduce((a, b) =>
          b.cost.totalMonthlyOutgoing < a.cost.totalMonthlyOutgoing ? b : a
        ).id,
    },
    {
      label: 'Base Rent',
      getValue: p => formatINR(p.cost.baseRent),
      getWinnerId: () => items.reduce((a, b) => (b.cost.baseRent < a.cost.baseRent ? b : a)).id,
    },
    {
      label: 'Security Deposit',
      getValue: p => (p.cost.deposit === 0 ? '₹0 (None)' : formatINR(p.cost.deposit)),
      getWinnerId: () => items.reduce((a, b) => (b.cost.deposit < a.cost.deposit ? b : a)).id,
    },
    {
      label: 'Distance',
      getValue: p => `${p.distanceKm} km (${p.commuteMinutes}m)`,
      getWinnerId: () => items.reduce((a, b) => (b.distanceKm < a.distanceKm ? b : a)).id,
    },
    {
      label: 'Room Type',
      getValue: p => p.roomType,
    },
    {
      label: 'Food',
      getValue: p => (p.foodIncluded ? `Included (${p.foodType})` : 'Not included'),
    },
    {
      label: 'WiFi & CCTV',
      getValue: p =>
        `${p.amenities.includes('WiFi') ? 'WiFi' : '—'} · ${p.amenities.includes('CCTV') ? 'CCTV' : '—'}`,
    },
    {
      label: 'Verification',
      getValue: p => (p.verified ? 'Verified' : 'Pending'),
    },
  ];

  const winCounts: Record<string, number> = {};
  items.forEach(i => {
    winCounts[i.id] = 0;
  });
  rows.forEach(r => {
    const winnerId = r.getWinnerId?.();
    if (winnerId) winCounts[winnerId] = (winCounts[winnerId] || 0) + 1;
  });
  const overallWinner = items.reduce((a, b) =>
    (winCounts[b.id] || 0) > (winCounts[a.id] || 0) ? b : a
  );
  const scoredRowsCount = rows.filter(r => Boolean(r.getWinnerId)).length;

  return (
    <ScreenContainer
      title="Compare"
      subtitle={`${items.length} shortlisted properties`}
      scrollable
      rightAction={
        <TouchableOpacity onPress={clearCompare}>
          <Text style={[styles.clearText, { color: currentTheme.primary }]}>Clear</Text>
        </TouchableOpacity>
      }
    >
      <AnimatedEntrance index={0}>
        <View
          style={[
            styles.winnerBanner,
            { backgroundColor: currentTheme.successSoft, borderColor: currentTheme.success },
          ]}
        >
          <MaterialCommunityIcons name="trophy-award" size={24} color={currentTheme.success} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.winnerTitle, { color: currentTheme.textPrimary }]}>
              {overallWinner.title} leads overall
            </Text>
            <Text style={[styles.winnerSub, { color: currentTheme.textSecondary }]}>
              Wins on {winCounts[overallWinner.id]} of {scoredRowsCount} scored criteria · Rent Score {overallWinner.rentScore}
            </Text>
          </View>
          <BadgeTag label="Best Pick" tone="success" />
        </View>
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={{ marginTop: 14 }}>
        <SectionCard noPadding>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              <View style={[styles.tableRow, { borderBottomColor: currentTheme.border }]}>
                <View style={[styles.attrCol, { borderRightColor: currentTheme.border }]}>
                  <Text style={[styles.headerAttr, { color: currentTheme.textSecondary }]}>
                    PARAMETER
                  </Text>
                </View>
                {items.map(item => {
                  const isWin = item.id === overallWinner.id;
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.valCol,
                        {
                          borderRightColor: currentTheme.border,
                          backgroundColor: isWin ? currentTheme.primarySoft : currentTheme.surface,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.colTitle,
                          { color: isWin ? currentTheme.primary : currentTheme.textPrimary },
                        ]}
                        numberOfLines={2}
                      >
                        {item.title}
                      </Text>
                      <TouchableOpacity
                        onPress={() => toggleCompare(item.id)}
                        style={{ marginTop: 4 }}
                      >
                        <Text style={[styles.removeLink, { color: currentTheme.error }]}>
                          Remove
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>

              {rows.map((row, rIdx) => {
                const winnerId = row.getWinnerId?.();
                return (
                  <View
                    key={row.label}
                    style={[
                      styles.tableRow,
                      rIdx < rows.length - 1 && { borderBottomColor: currentTheme.border },
                      rIdx === rows.length - 1 && { borderBottomWidth: 0 },
                    ]}
                  >
                    <View style={[styles.attrCol, { borderRightColor: currentTheme.border }]}>
                      <Text style={[styles.attrLabel, { color: currentTheme.textSecondary }]}>
                        {row.label}
                      </Text>
                    </View>
                    {items.map(item => {
                      const isRowWin = winnerId === item.id;
                      return (
                        <View
                          key={`${row.label}-${item.id}`}
                          style={[
                            styles.valCol,
                            {
                              borderRightColor: currentTheme.border,
                              backgroundColor: isRowWin
                                ? currentTheme.successSoft
                                : currentTheme.surface,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.valText,
                              {
                                color: isRowWin ? currentTheme.success : currentTheme.textPrimary,
                                fontFamily: isRowWin ? FontFamily.bold : FontFamily.medium,
                              },
                            ]}
                          >
                            {row.getValue(item)}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={styles.ctaRow}>
        {items.slice(0, 2).map(item => (
          <View key={item.id} style={{ flex: 1 }}>
            <CustomButton
              title={`Book ${item.title.split(' ')[0]}`}
              variant={item.id === overallWinner.id ? 'primary' : 'outline'}
              size="sm"
              onPressFunction={() => navigation.navigate('bookVisit', { propertyId: item.id })}
              icon={<Feather name="calendar" size={14} color={item.id === overallWinner.id ? currentTheme.white : currentTheme.primary} />}
            />
          </View>
        ))}
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  clearText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  winnerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  winnerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  winnerSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  attrCol: {
    width: 124,
    padding: 12,
    justifyContent: 'center',
    borderRightWidth: 1,
  },
  valCol: {
    width: 136,
    padding: 12,
    justifyContent: 'center',
    borderRightWidth: 1,
  },
  headerAttr: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
  },
  colTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
  },
  removeLink: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
  },
  attrLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  valText: {
    fontSize: 13,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
});

export default CompareScreen;
