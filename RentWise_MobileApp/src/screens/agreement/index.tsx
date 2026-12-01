import React, { useState } from 'react';
import { Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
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
import * as agreementController from './agreementController';
import styles from './stylesheet';

const AgreementScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { user, activeBooking } = agreementController.getAgreementInitialData();

  const [signature, setSignature] = useState(user.name);
  const [policeVerification, setPoliceVerification] = useState(true);
  const [signing, setSigning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const handleSign = async () => {
    if (!signature.trim() || signing) return;
    setErrorMsg(null);
    setSigning(true);
    try {
      await agreementController.signAgreement({
        bookingId: booking.id,
        signatureText: signature.trim(),
        policeVerificationRequested: policeVerification,
      });
      navigation.replace('bookingConfirmed');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to finalize digital agreement. Please retry.');
    } finally {
      setSigning(false);
    }
  };

  return (
    <ScreenContainer
      title="Digital Agreement"
      subtitle="State-compliant leave & license summary"
      onBack={() => navigation.goBack()}
      scrollable
      keyboardAware
      footer={
        <View style={{ gap: 8 }}>
          {errorMsg ? (
            <Text style={{ color: currentTheme.error, fontFamily: FontFamily.medium, fontSize: 12 }}>
              {errorMsg}
            </Text>
          ) : null}
          <CustomButton
            title="E-Sign & Finalize Booking"
            isLoading={signing}
            disabled={!signature.trim() || signing}
            onPressFunction={handleSign}
          />
        </View>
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

export default AgreementScreen;
