import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomButton,
  CustomInput,
  CustomToggle,
  InfoRow,
  ScreenContainer,
  SectionCard,
  formatINR,
} from '../../components';

const AgreementScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { user, activeBooking, saveBooking } = useAppState();

  const [signature, setSignature] = useState(user.name);
  const [policeVerification, setPoliceVerification] = useState(true);

  const booking = activeBooking || {
    id: 'RW-849201',
    propertyId: 'prop-1',
    propertyTitle: 'Sunshine Residency PG',
    locality: 'Baner, Pune',
    roomType: 'Single',
    moveInDate: '01-12-2026',
    leaseMonths: 11,
    depositAmount: 9200,
    firstMonthRent: 9200,
    totalPaid: 18400,
    paymentMethod: 'GPay',
    paymentMode: 'Deposit + 1st Month' as const,
    status: 'Pending Agreement' as const,
    agreementSigned: false,
  };

  const handleSign = () => {
    if (!signature.trim()) return;
    saveBooking({
      ...booking,
      status: 'Confirmed',
      agreementSigned: true,
      signedAt: new Date().toLocaleString(),
      signatureText: signature.trim(),
      policeVerificationRequested: policeVerification,
    });
    navigation.replace('bookingConfirmed');
  };

  return (
    <ScreenContainer
      title="Digital Agreement"
      subtitle="State-compliant leave & license summary"
      onBack={() => navigation.goBack()}
      scrollable
      keyboardAware
      footer={
        <CustomButton
          title="E-Sign & Finalize Booking"
          disabled={!signature.trim()}
          onPressFunction={handleSign}
        />
      }
    >
      <AnimatedEntrance index={0}>
        <SectionCard title="AGREEMENT TERMS" rightLabel={booking.id}>
          <InfoRow label="Tenant" value={user.name} />
          <InfoRow label="Property" value={booking.propertyTitle} />
          <InfoRow label="Location" value={booking.locality} />
          <InfoRow label="Move-in date" value={booking.moveInDate} />
          <InfoRow label="Lease duration" value={`${booking.leaseMonths} months`} />
          <InfoRow label="Monthly rent" value={formatINR(booking.firstMonthRent)} />
          <InfoRow
            label="Security deposit"
            value={formatINR(booking.depositAmount)}
            showDivider={false}
          />
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={{ marginTop: 14 }}>
        <SectionCard title="STATUTORY ADD-ON">
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleTitle, { color: currentTheme.textPrimary }]}>
                Auto-generate Police Verification Form
              </Text>
              <Text style={[styles.toggleSub, { color: currentTheme.textSecondary }]}>
                Recommended for Maharashtra & Delhi NCR rentals
              </Text>
            </View>
            <CustomToggle value={policeVerification} onValueChange={setPoliceVerification} />
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 14 }}>
        <SectionCard title="E-SIGNATURE" rightLabel="Timestamped">
          <CustomInput
            inputType="Text"
            labelText="Type full legal name to sign"
            value={signature}
            onChangeText={setSignature}
          />

          <View
            style={[
              styles.sigPreview,
              {
                backgroundColor: currentTheme.background,
                borderColor: signature.trim() ? currentTheme.success : currentTheme.border,
              },
            ]}
          >
            <Text style={[styles.sigScript, { color: currentTheme.primary }]}>
              {signature.trim() || 'Signature preview'}
            </Text>
            <View style={styles.sigMeta}>
              <MaterialCommunityIcons name="check-decagram" size={14} color={currentTheme.success} />
              <Text style={[styles.sigMetaText, { color: currentTheme.textSecondary }]}>
                Verified via OTP + IP Audit Log
              </Text>
            </View>
          </View>

          <View style={{ marginTop: 10 }}>
            <BadgeTag label="Downloadable PDF ready upon signing" tone="primary" />
          </View>
        </SectionCard>
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  toggleSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  sigPreview: {
    marginTop: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
  },
  sigScript: {
    fontFamily: FontFamily.boldItalic,
    fontSize: 22,
  },
  sigMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },
  sigMetaText: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
  },
});

export default AgreementScreen;
