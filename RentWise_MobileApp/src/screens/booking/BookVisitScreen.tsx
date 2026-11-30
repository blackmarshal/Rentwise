import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import { RoomType } from '../../types';
import {
  AnimatedEntrance,
  BadgeTag,
  CostBreakdownCard,
  CustomButton,
  CustomInput,
  InfoRow,
  ScreenContainer,
  SectionCard,
  SelectableChip,
  formatINR,
} from '../../components';

const LEASE_DURATIONS = [1, 3, 6, 11];
const ROOM_OPTIONS: RoomType[] = ['Single', 'Double', 'Shared', '1BHK'];

const BookVisitScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { properties, setActiveBooking } = useAppState();
  const propertyId = route?.params?.propertyId || properties[0]?.id;
  const property = properties.find(p => p.id === propertyId) || properties[0];

  const [intent, setIntent] = useState<'Book Now' | 'Schedule Visit'>('Book Now');
  const [moveInDate, setMoveInDate] = useState('01-12-2026');
  const [roomType, setRoomType] = useState<RoomType>(property.roomType);
  const [leaseMonths, setLeaseMonths] = useState(11);

  const dueNow = property.cost.deposit + property.cost.baseRent;

  const handleProceed = () => {
    const bookingId = `RW-${Math.floor(100000 + Math.random() * 900000)}`;
    setActiveBooking({
      id: bookingId,
      propertyId: property.id,
      propertyTitle: property.title,
      locality: property.locality,
      roomType,
      moveInDate,
      leaseMonths,
      depositAmount: property.cost.deposit,
      firstMonthRent: property.cost.baseRent,
      totalPaid: dueNow,
      paymentMethod: 'UPI (GPay)',
      paymentMode: 'Deposit + 1st Month',
      status: intent === 'Schedule Visit' ? 'Visit Scheduled' : 'Pending Agreement',
      agreementSigned: false,
    });

    if (intent === 'Schedule Visit') {
      navigation.navigate('bookingConfirmed', { isVisitOnly: true });
    } else {
      navigation.navigate('payment', { propertyId: property.id });
    }
  };

  return (
    <ScreenContainer
      title={intent === 'Book Now' ? 'Book Property' : 'Schedule Visit'}
      subtitle={property.title}
      onBack={() => navigation.goBack()}
      scrollable
      footer={
        <CustomButton
          title={
            intent === 'Schedule Visit'
              ? 'Confirm Free Visit'
              : `Proceed to Pay ${formatINR(dueNow)}`
          }
          onPressFunction={handleProceed}
        />
      }
    >
      <AnimatedEntrance index={0}>
        <SectionCard>
          <View style={styles.propHead}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.propTitle, { color: currentTheme.textPrimary }]}>
                {property.title}
              </Text>
              <Text style={[styles.propSub, { color: currentTheme.textSecondary }]}>
                {property.address}
              </Text>
            </View>
            <BadgeTag label={`Score ${property.rentScore}`} tone="success" />
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={styles.modeRow}>
        {(['Book Now', 'Schedule Visit'] as const).map(opt => (
          <SelectableChip
            key={opt}
            shape="tile"
            label={opt}
            subtitle={opt === 'Book Now' ? 'Instant lock + agreement' : 'Visit before paying'}
            selected={intent === opt}
            style={{ flex: 1 }}
            onPress={() => setIntent(opt)}
          />
        ))}
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 14 }}>
        <SectionCard title="MOVE-IN & TENANCY">
          <CustomInput
            inputType="DatePicker"
            labelText="Move-in / Visit date"
            value={moveInDate}
            placeholder="Select date"
            onChange={(d: string) => setMoveInDate(d)}
            dateImageRight
          />

          <Text style={[styles.fieldLabel, { color: currentTheme.textPrimary }]}>Room Type</Text>
          <View style={styles.chipWrap}>
            {ROOM_OPTIONS.map(r => (
              <SelectableChip
                key={r}
                label={r}
                selected={roomType === r}
                onPress={() => setRoomType(r)}
              />
            ))}
          </View>

          <Text style={[styles.fieldLabel, { color: currentTheme.textPrimary }]}>
            Lease Duration
          </Text>
          <View style={styles.chipWrap}>
            {LEASE_DURATIONS.map(m => (
              <SelectableChip
                key={m}
                label={`${m} ${m === 1 ? 'Month' : 'Months'}`}
                selected={leaseMonths === m}
                onPress={() => setLeaseMonths(m)}
              />
            ))}
          </View>
        </SectionCard>
      </AnimatedEntrance>

      {intent === 'Book Now' ? (
        <>
          <AnimatedEntrance index={3} style={{ marginTop: 14 }}>
            <SectionCard title="DUE AT BOOKING">
              <InfoRow label="1st month base rent" value={formatINR(property.cost.baseRent)} />
              <InfoRow
                label="Refundable security deposit"
                value={property.cost.deposit === 0 ? '₹0 (Zero Deposit)' : formatINR(property.cost.deposit)}
              />
              <InfoRow
                label="Total payable now"
                value={formatINR(dueNow)}
                valueColor={currentTheme.primary}
                showDivider={false}
              />
            </SectionCard>
          </AnimatedEntrance>

          <AnimatedEntrance index={4} style={{ marginTop: 14 }}>
            <CostBreakdownCard cost={property.cost} />
          </AnimatedEntrance>
        </>
      ) : (
        <AnimatedEntrance index={3} style={{ marginTop: 14 }}>
          <SectionCard title="VISIT DETAILS">
            <InfoRow
              label="Owner contact"
              value={property.owner.name}
              icon={<Feather name="user-check" size={15} color={currentTheme.success} />}
            />
            <InfoRow label="Booking fee" value="₹0 (Free)" valueColor={currentTheme.success} showDivider={false} />
          </SectionCard>
        </AnimatedEntrance>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  propHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  propTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
  },
  propSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 3,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  fieldLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    marginTop: 16,
    marginBottom: 8,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});

export default BookVisitScreen;
