import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomButton,
  InfoRow,
  ScreenContainer,
  SectionCard,
  SelectableChip,
  formatINR,
} from '../../components';

const UPI_APPS = ['GPay', 'PhonePe', 'Paytm', 'BHIM UPI'];
const OTHER_METHODS = ['Debit / Credit Card', 'Net Banking'];

const PaymentScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { activeBooking, setActiveBooking } = useAppState();

  const [paymentMode, setPaymentMode] = useState<'Deposit + 1st Month' | 'Deposit Only'>(
    activeBooking?.paymentMode || 'Deposit + 1st Month'
  );
  const [selectedMethod, setSelectedMethod] = useState('GPay');

  const deposit = activeBooking?.depositAmount ?? 9200;
  const rent = activeBooking?.firstMonthRent ?? 9200;
  const amountDue = paymentMode === 'Deposit Only' ? deposit : deposit + rent;

  const handlePay = () => {
    if (activeBooking) {
      setActiveBooking({
        ...activeBooking,
        paymentMode,
        paymentMethod: selectedMethod,
        totalPaid: amountDue,
      });
    }
    navigation.navigate('paymentProcessing');
  };

  return (
    <ScreenContainer
      title="Payment"
      subtitle="PCI-DSS secured via Razorpay"
      onBack={() => navigation.goBack()}
      scrollable
      footer={
        <CustomButton
          title={`Pay ${formatINR(amountDue)} via ${selectedMethod}`}
          onPressFunction={handlePay}
        />
      }
    >
      <AnimatedEntrance index={0}>
        <SectionCard title="AMOUNT SUMMARY" rightLabel="Instant Receipt">
          <View style={styles.modeRow}>
            {(['Deposit + 1st Month', 'Deposit Only'] as const).map(mode => (
              <SelectableChip
                key={mode}
                label={mode}
                selected={paymentMode === mode}
                style={{ flex: 1 }}
                onPress={() => setPaymentMode(mode)}
              />
            ))}
          </View>

          <InfoRow label="Security deposit" value={formatINR(deposit)} />
          {paymentMode === 'Deposit + 1st Month' ? (
            <InfoRow label="1st month rent" value={formatINR(rent)} />
          ) : null}
          <InfoRow
            label="Total payable"
            value={formatINR(amountDue)}
            valueColor={currentTheme.primary}
            showDivider={false}
          />
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={{ marginTop: 14 }}>
        <SectionCard title="INSTANT UPI (RECOMMENDED)" rightLabel="Zero Fee">
          <View style={styles.upiGrid}>
            {UPI_APPS.map(app => {
              const active = selectedMethod === app;
              return (
                <TouchableOpacity
                  key={app}
                  onPress={() => setSelectedMethod(app)}
                  activeOpacity={0.85}
                  style={[
                    styles.upiTile,
                    {
                      backgroundColor: active ? currentTheme.primarySoft : currentTheme.background,
                      borderColor: active ? currentTheme.primary : currentTheme.border,
                      borderWidth: active ? 1.5 : 1,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="cellphone-nfc"
                    size={20}
                    color={active ? currentTheme.primary : currentTheme.textSecondary}
                  />
                  <Text
                    style={[
                      styles.upiText,
                      { color: active ? currentTheme.primary : currentTheme.textPrimary },
                    ]}
                  >
                    {app}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 14 }}>
        <SectionCard title="CARDS & NET BANKING">
          <View style={{ gap: 10 }}>
            {OTHER_METHODS.map(method => {
              const active = selectedMethod === method;
              return (
                <TouchableOpacity
                  key={method}
                  onPress={() => setSelectedMethod(method)}
                  style={[
                    styles.methodRow,
                    {
                      backgroundColor: active ? currentTheme.primarySoft : currentTheme.background,
                      borderColor: active ? currentTheme.primary : currentTheme.border,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={method.includes('Card') ? 'credit-card-outline' : 'bank-outline'}
                    size={20}
                    color={active ? currentTheme.primary : currentTheme.textSecondary}
                  />
                  <Text style={[styles.methodLabel, { color: currentTheme.textPrimary }]}>
                    {method}
                  </Text>
                  {active ? <BadgeTag label="Selected" tone="primary" /> : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </SectionCard>
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  upiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  upiTile: {
    width: '48%',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  upiText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  methodLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    flex: 1,
  },
});

export default PaymentScreen;
