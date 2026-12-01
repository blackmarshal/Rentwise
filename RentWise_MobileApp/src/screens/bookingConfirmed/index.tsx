import React, { useState } from 'react';
import { View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import {
  CustomButton,
  CustomModalDialog,
  InfoRow,
  ScreenContainer,
  SectionCard,
  StateFeedbackView,
  formatINR,
} from '../../components';
import * as bookingConfirmedController from './bookingConfirmedController';
import styles from './stylesheet';

const BookingConfirmedScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { activeBooking, properties } = bookingConfirmedController.getConfirmedBookingData();
  const isVisitOnly = route?.params?.isVisitOnly === true;
  const [infoModal, setInfoModal] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadAgreement = async () => {
    if (!activeBooking?.id) {
      setInfoModal('Signed PDF rental agreement saved to your RentWise Bookings vault.');
      return;
    }
    setDownloading(true);
    try {
      const summary = await bookingConfirmedController.getAgreementSummary(activeBooking.id);
      setInfoModal(
        `Agreement ${summary.agreementId} verified.\nSigned by: ${summary.signatureText || 'Tenant'}\nSigned at: ${summary.signedAt || 'Now'}\nDeposit: ${formatINR(summary.securityDeposit || 0)}`
      );
    } catch {
      setInfoModal('Signed rental agreement is cached locally in your RentWise Bookings vault.');
    } finally {
      setDownloading(false);
    }
  };

  const handleChatLandlord = async () => {
    const prop = properties.find(p => p.id === activeBooking?.propertyId);
    const thread = await bookingConfirmedController.startChatThread({
      name: prop?.owner?.name || 'Rajesh Deshmukh',
      roleLabel: 'Verified Landlord',
      propertyTitle: activeBooking?.propertyTitle || prop?.title,
      locality: prop?.locality,
      isLandlord: true,
    });
    navigation.navigate('chatRoom', { threadId: thread.id });
  };

  return (
    <ScreenContainer surfaceBackground scrollable>
      <StateFeedbackView
        tone="success"
        icon={<MaterialCommunityIcons name="home-check-outline" size={40} color={currentTheme.white} />}
        title={isVisitOnly ? 'Visit Scheduled!' : 'Booking Confirmed!'}
        description={
          isVisitOnly
            ? 'The verified owner has received your visit request and will meet you on time.'
            : 'Your deposit, digital rental agreement, and move-in pass are all locked in.'
        }
        primaryActionLabel="Back to Home Feed"
        onPrimaryAction={() => {
          bookingConfirmedController.switchToHomeTab();
          navigation.reset({ index: 0, routes: [{ name: 'mainTabs' }] });
        }}
        secondaryActionLabel="Chat with Landlord"
        onSecondaryAction={handleChatLandlord}
      >
        <SectionCard title="BOOKING SUMMARY" rightLabel={activeBooking?.id || 'RW-849201'}>
          <InfoRow
            label="Property"
            value={activeBooking?.propertyTitle || 'Sunshine Residency PG'}
          />
          <InfoRow label="Move-in Date" value={activeBooking?.moveInDate || '01-12-2026'} />
          <InfoRow label="Room" value={activeBooking?.roomType || 'Single'} />
          <InfoRow
            label={isVisitOnly ? 'Booking Fee' : 'Amount Paid'}
            value={isVisitOnly ? '₹0 (Free Visit)' : formatINR(activeBooking?.totalPaid ?? 18400)}
            valueColor={currentTheme.success}
            showDivider={false}
          />
        </SectionCard>

        {!isVisitOnly ? (
          <View style={styles.extraActions}>
            <View style={{ flex: 1 }}>
              <CustomButton
                title="Download Agreement"
                variant="secondary"
                size="sm"
                isLoading={downloading}
                onPressFunction={handleDownloadAgreement}
              />
            </View>
            <View style={{ flex: 1 }}>
              <CustomButton
                title="Packers & Movers"
                variant="outline"
                size="sm"
                onPressFunction={() =>
                  setInfoModal('Partner quote: Baner local shifting starts at ₹1,499 with verified movers.')
                }
              />
            </View>
          </View>
        ) : null}
      </StateFeedbackView>

      <CustomModalDialog
        visible={Boolean(infoModal)}
        onClose={() => setInfoModal(null)}
        onConfirm={() => setInfoModal(null)}
        title="Move-in Services"
        message={infoModal || ''}
        confirmLabel="Got it"
        cancelLabel="Close"
        icon={<MaterialCommunityIcons name="file-check-outline" size={26} color={currentTheme.primary} />}
      />
    </ScreenContainer>
  );
};

export default BookingConfirmedScreen;
