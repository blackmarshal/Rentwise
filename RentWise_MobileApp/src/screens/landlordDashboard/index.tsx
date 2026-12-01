import React, { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomButton,
  RentScoreBadge,
  ScreenContainer,
  SectionCard,
  formatINR,
} from '../../components';
import * as landlordDashboardController from './landlordDashboardController';
import styles from './stylesheet';

const LandlordDashboardScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [state, setState] = useState(() =>
    landlordDashboardController.getLandlordDashboardState()
  );
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setState(landlordDashboardController.getLandlordDashboardState());
    return landlordDashboardController.subscribeLandlordDashboardState(setState);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await landlordDashboardController.refreshDashboard();
    } finally {
      setRefreshing(false);
    }
  };

  const { properties, tenants } = state;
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
      refreshing={refreshing}
      onRefresh={handleRefresh}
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

export default LandlordDashboardScreen;
