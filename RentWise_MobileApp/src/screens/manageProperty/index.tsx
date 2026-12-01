import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { Property } from '../../types';
import {
  AnimatedEntrance,
  CustomButton,
  InfoRow,
  RentScoreBadge,
  ScreenContainer,
  SectionCard,
  SelectableChip,
  formatINR,
} from '../../components';
import * as managePropertyController from './managePropertyController';
import styles from './stylesheet';

const STATUS_OPTIONS: Property['status'][] = ['Available', 'Occupied', 'Under Maintenance'];

const ManagePropertyScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const routePropertyId = route?.params?.propertyId;
  const [property, setProperty] = useState(() =>
    managePropertyController.getManagedProperty(routePropertyId)
  );

  useEffect(() => {
    setProperty(managePropertyController.getManagedProperty(routePropertyId));
    return managePropertyController.subscribeManagedProperty(routePropertyId, setProperty);
  }, [routePropertyId]);

  const conversionRate =
    property.views7d > 0
      ? ((property.visitsCount / property.views7d) * 100).toFixed(1)
      : '0.0';

  return (
    <ScreenContainer
      title="Manage Property"
      subtitle={property.title}
      onBack={() => navigation.goBack()}
      scrollable
      footer={
        <CustomButton
          title="Edit Listing Details"
          onPressFunction={() => navigation.navigate('addProperty', { propertyId: property.id })}
          icon={<Feather name="edit-2" size={16} color={currentTheme.white} />}
        />
      }
    >
      <AnimatedEntrance index={0}>
        <SectionCard title="RENT SCORE & PRICING">
          <View style={{ marginBottom: 12 }}>
            <RentScoreBadge score={property.rentScore} size={52} showLabel />
          </View>
          <InfoRow label="Base Rent" value={formatINR(property.cost.baseRent)} />
          <InfoRow label="True Monthly Cost" value={formatINR(property.cost.totalMonthlyOutgoing)} />
          <InfoRow
            label="Rooms Available"
            value={`${property.roomsAvailable} of ${property.totalRooms}`}
            showDivider={false}
          />
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={{ marginTop: 14 }}>
        <SectionCard title="AVAILABILITY STATUS" rightLabel="Live in search">
          <View style={styles.statusRow}>
            {STATUS_OPTIONS.map(status => (
              <SelectableChip
                key={status}
                label={status}
                selected={property.status === status}
                onPress={() => managePropertyController.updatePropertyStatus(property.id, status)}
              />
            ))}
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 14 }}>
        <SectionCard title="7-DAY LISTING ANALYTICS">
          <InfoRow label="Property Views" value={String(property.views7d)} />
          <InfoRow label="Added to Compare" value={String(property.comparesCount)} />
          <InfoRow label="Visits Booked" value={String(property.visitsCount)} />
          <InfoRow
            label="Visit Conversion Rate"
            value={`${conversionRate}%`}
            valueColor={currentTheme.success}
            showDivider={false}
          />
        </SectionCard>
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

export default ManagePropertyScreen;
