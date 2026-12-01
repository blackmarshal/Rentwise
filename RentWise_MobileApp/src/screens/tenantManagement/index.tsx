import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { TenantRecord } from '../../types';
import {
  AnimatedEntrance,
  Avatar,
  BadgeTag,
  CustomButton,
  CustomModalDialog,
  InfoRow,
  ScreenContainer,
  SectionCard,
  SelectableChip,
  formatINR,
} from '../../components';
import * as tenantManagementController from './tenantManagementController';
import styles from './stylesheet';

const TenantManagementScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [tenants, setTenants] = useState(() => tenantManagementController.getTenantsState());
  const [tab, setTab] = useState<'Active' | 'Past'>('Active');
  const [issueTenant, setIssueTenant] = useState<TenantRecord | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setTenants(tenantManagementController.getTenantsState());
    return tenantManagementController.subscribeTenantsState(setTenants);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await tenantManagementController.refreshTenants();
    } finally {
      setRefreshing(false);
    }
  };

  const visible = tenants.filter(t => (tab === 'Active' ? t.isActive : !t.isActive));

  return (
    <ScreenContainer
      title="Tenant Management"
      subtitle="Rent payments, reminders & renewals"
      onBack={() => navigation.goBack()}
      scrollable
      refreshing={refreshing}
      onRefresh={handleRefresh}
    >
      <View style={styles.tabs}>
        {(['Active', 'Past'] as const).map(t => (
          <SelectableChip
            key={t}
            label={`${t} Tenants`}
            selected={tab === t}
            style={{ flex: 1 }}
            onPress={() => setTab(t)}
          />
        ))}
      </View>

      <View style={{ gap: 14 }}>
        {visible.map((ten, idx) => (
          <AnimatedEntrance key={ten.id} index={idx}>
            <SectionCard>
              <View style={styles.headerRow}>
                <Avatar name={ten.name} size={46} verified />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: currentTheme.textPrimary }]}>{ten.name}</Text>
                  <Text style={[styles.meta, { color: currentTheme.textSecondary }]}>
                    {ten.propertyTitle} · {ten.roomLabel}
                  </Text>
                </View>
                <BadgeTag
                  label={ten.paymentStatus}
                  tone={
                    ten.paymentStatus === 'Paid'
                      ? 'success'
                      : ten.paymentStatus === 'Due Soon'
                      ? 'warning'
                      : 'error'
                  }
                />
              </View>

              <View style={{ marginTop: 10 }}>
                <InfoRow label="Monthly Rent" value={formatINR(ten.monthlyRent)} />
                <InfoRow label="Lease Period" value={`${ten.moveInDate} → ${ten.leaseEndDate}`} />
                <InfoRow
                  label="Reputation Score"
                  value={`${ten.reputationScore}/100`}
                  valueColor={currentTheme.primary}
                  showDivider={false}
                />
              </View>

              {ten.isActive && ten.daysToRenewal <= 30 ? (
                <View style={{ marginTop: 6, marginBottom: 10 }}>
                  <BadgeTag
                    label={`Lease renewal due in ${ten.daysToRenewal} days`}
                    tone="warning"
                  />
                </View>
              ) : null}

              {ten.isActive ? (
                <View style={styles.actionsRow}>
                  <View style={{ flex: 1 }}>
                    <CustomButton
                      title={ten.reminderSent ? 'Reminder Sent' : 'Rent Reminder'}
                      variant={ten.reminderSent ? 'secondary' : 'primary'}
                      size="sm"
                      onPressFunction={() => tenantManagementController.sendRentReminder(ten.id)}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <CustomButton
                      title="Raise Issue"
                      variant="outline"
                      size="sm"
                      onPressFunction={() => setIssueTenant(ten)}
                    />
                  </View>
                </View>
              ) : null}
            </SectionCard>
          </AnimatedEntrance>
        ))}
      </View>

      <CustomModalDialog
        visible={Boolean(issueTenant)}
        onClose={() => setIssueTenant(null)}
        onConfirm={async () => {
          if (issueTenant) {
            await tenantManagementController.flagTenantIssue(issueTenant.id).catch(() => {});
          }
          setIssueTenant(null);
        }}
        title={`Flag Issue for ${issueTenant?.name || 'Tenant'}`}
        message="Report late rent payment or property maintenance damage. Moderated flags adjust the tenant's portable RentWise Reputation Score."
        confirmLabel="Submit Flag"
        cancelLabel="Cancel"
        danger
        icon={<MaterialCommunityIcons name="alert-outline" size={26} color={currentTheme.error} />}
      />
    </ScreenContainer>
  );
};

export default TenantManagementScreen;
