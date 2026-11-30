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
  CustomButton,
  RentScoreBadge,
  ScreenContainer,
  SectionCard,
  formatINR,
} from '../../components';

const LandlordDashboardScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { properties, tenants } = useAppState();

  const totalViews = properties.reduce((sum, p) => sum + p.views7d, 0);
  const totalEnquiries = properties.reduce((sum, p) => sum + p.enquiriesCount, 0);
  const activeTenants = tenants.filter(t => t.isActive);
  const monthlyEarnings = activeTenants.reduce((sum, t) => sum + t.monthlyRent, 0);

  return (
    <ScreenContainer
      title="Landlord Dashboard"
      subtitle="Portfolio health, earnings & listings"
      onBack={() => navigation.goBack()}
      scrollable
      rightAction={
        <TouchableOpacity
          onPress={() => navigation.navigate('addProperty')}
          style={[styles.addBtn, { backgroundColor: currentTheme.primary }]}
        >
          <Feather name="plus" size={18} color={currentTheme.white} />
        </TouchableOpacity>
      }
    >
      <AnimatedEntrance index={0} style={styles.kpiGrid}>
        {[
          { label: '7-Day Views', value: String(totalViews), color: currentTheme.primary },
          { label: 'Enquiries', value: String(totalEnquiries), color: currentTheme.secondary },
          { label: 'Active Tenants', value: String(activeTenants.length), color: currentTheme.success },
          { label: 'Monthly Rent', value: formatINR(monthlyEarnings), color: currentTheme.warning },
        ].map(kpi => (
          <View
            key={kpi.label}
            style={[
              styles.kpiCard,
              { backgroundColor: currentTheme.surface, borderColor: currentTheme.border },
            ]}
          >
            <Text style={[styles.kpiVal, { color: kpi.color }]}>{kpi.value}</Text>
            <Text style={[styles.kpiLabel, { color: currentTheme.textSecondary }]}>{kpi.label}</Text>
          </View>
        ))}
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={styles.quickRow}>
        <View style={{ flex: 1 }}>
          <CustomButton
            title="Add Property"
            size="sm"
            onPressFunction={() => navigation.navigate('addProperty')}
            icon={<Feather name="plus-circle" size={16} color={currentTheme.white} />}
          />
        </View>
        <View style={{ flex: 1 }}>
          <CustomButton
            title="Tenants"
            variant="outline"
            size="sm"
            onPressFunction={() => navigation.navigate('tenantManagement')}
            icon={<MaterialCommunityIcons name="account-group-outline" size={17} color={currentTheme.primary} />}
          />
        </View>
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 18 }}>
        <SectionCard title="YOUR PROPERTIES" rightLabel="Tap to manage">
          <View style={{ gap: 12 }}>
            {properties.map(prop => (
              <TouchableOpacity
                key={prop.id}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('manageProperty', { propertyId: prop.id })}
                style={[
                  styles.propRow,
                  { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
                ]}
              >
                <RentScoreBadge score={prop.rentScore} size={46} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.propName, { color: currentTheme.textPrimary }]} numberOfLines={1}>
                    {prop.title}
                  </Text>
                  <Text style={[styles.propMeta, { color: currentTheme.textSecondary }]}>
                    {formatINR(prop.cost.baseRent)}/mo · {prop.views7d} views · {prop.roomsAvailable}/{prop.totalRooms} free
                  </Text>
                  <View style={{ marginTop: 6 }}>
                    <BadgeTag
                      label={prop.status}
                      tone={
                        prop.status === 'Available'
                          ? 'success'
                          : prop.status === 'Under Maintenance'
                          ? 'warning'
                          : 'neutral'
                      }
                    />
                  </View>
                </View>
                <Feather name="chevron-right" size={18} color={currentTheme.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        </SectionCard>
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  kpiCard: {
    width: '48.5%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  kpiVal: {
    fontFamily: FontFamily.extraBold,
    fontSize: 20,
  },
  kpiLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    marginTop: 4,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  propRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  propName: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  propMeta: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
});

export default LandlordDashboardScreen;
