import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { RealCostBreakdown } from '../types';
import { InfoRow, SectionCard } from './SectionCard';

interface CostBreakdownCardProps {
  cost: RealCostBreakdown;
  title?: string;
}

export const formatINR = (amount: number) => {
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const CostBreakdownCard: React.FC<CostBreakdownCardProps> = ({
  cost,
  title = 'Real Monthly Cost Transparency',
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const hiddenExtras =
    cost.totalMonthlyOutgoing - cost.baseRent;

  return (
    <SectionCard title={title} rightLabel="No Hidden Surprises">
      <InfoRow label="Base monthly rent" value={formatINR(cost.baseRent)} />
      <InfoRow
        label="Avg. electricity estimate"
        value={cost.electricityEstimate === 0 ? 'Included' : formatINR(cost.electricityEstimate)}
        valueColor={cost.electricityEstimate === 0 ? currentTheme.success : currentTheme.textPrimary}
      />
      <InfoRow
        label="Monthly maintenance"
        value={cost.maintenance === 0 ? 'Included' : formatINR(cost.maintenance)}
        valueColor={cost.maintenance === 0 ? currentTheme.success : currentTheme.textPrimary}
      />
      <InfoRow
        label="WiFi & utilities"
        value={
          cost.wifi + cost.waterAndGenerator === 0
            ? 'Included'
            : formatINR(cost.wifi + cost.waterAndGenerator)
        }
        valueColor={
          cost.wifi + cost.waterAndGenerator === 0 ? currentTheme.success : currentTheme.textPrimary
        }
      />
      <InfoRow
        label={`Deposit burden (${formatINR(cost.deposit)} / ${cost.tenancyMonths}m)`}
        value={cost.depositBurdenPerMonth === 0 ? '₹0 (No Deposit)' : formatINR(cost.depositBurdenPerMonth)}
        valueColor={cost.depositBurdenPerMonth === 0 ? currentTheme.success : currentTheme.textSecondary}
        showDivider={false}
      />

      <View
        style={[
          styles.totalBox,
          {
            backgroundColor: currentTheme.primarySoft,
            borderColor: currentTheme.primary,
          },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={[styles.totalLabel, { color: currentTheme.textPrimary }]}>
            True Monthly Outgoing
          </Text>
          <Text style={[styles.totalSub, { color: currentTheme.textSecondary }]}>
            Includes {formatINR(hiddenExtras)}/mo beyond base rent
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[styles.totalPrice, { color: currentTheme.primary }]}>
            {formatINR(cost.totalMonthlyOutgoing)}
          </Text>
          <View style={styles.badgeLine}>
            <MaterialCommunityIcons name="shield-check" size={13} color={currentTheme.success} />
            <Text style={[styles.verifiedCalc, { color: currentTheme.success }]}>Verified calc</Text>
          </View>
        </View>
      </View>
    </SectionCard>
  );
};

const styles = StyleSheet.create({
  totalBox: {
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
  },
  totalSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    marginTop: 2,
  },
  totalPrice: {
    fontFamily: FontFamily.extraBold,
    fontSize: 20,
  },
  badgeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  verifiedCalc: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
  },
});
