import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { MotionTiming } from '../utils/Animations';
import { AppUpdateConfig } from '../types';
import { getAppStateSnapshot, subscribeAppState } from '../services/appStorage';
import {
  dismissOptionalUpdate,
  openUpdateStoreUrl,
} from '../services/appUpdateService';
import CustomButton from './CustomButton';
import { BadgeTag } from './SectionCard';

interface AppUpdateModalProps {
  visible: boolean;
  config: AppUpdateConfig | null;
  onUpdateNow: () => Promise<boolean> | boolean | void;
  onLater: () => void;
}

export const AppUpdateModal: React.FC<AppUpdateModalProps> = ({
  visible,
  config,
  onUpdateNow,
  onLater,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const [openingStore, setOpeningStore] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setLinkError(null);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: MotionTiming.fast,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 120,
          friction: 10,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.92);
    }
  }, [fadeAnim, scaleAnim, visible]);

  if (!config || !visible) return null;

  const isForce = Boolean(config.forceUpdate);
  const accentColor = isForce ? currentTheme.warning : currentTheme.primary;
  const accentSoft = isForce ? currentTheme.warningSoft : currentTheme.primarySoft;

  const handleUpdatePress = async () => {
    setLinkError(null);
    setOpeningStore(true);
    try {
      const opened = await onUpdateNow();
      if (opened === false) {
        setLinkError(
          'Unable to open the update link on this device. Please update from your app store.'
        );
      }
    } finally {
      setOpeningStore(false);
    }
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        if (!isForce) {
          onLater();
        }
      }}
    >
      <Animated.View
        style={[
          styles.overlay,
          { backgroundColor: currentTheme.overlay, opacity: fadeAnim },
        ]}
      >
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: currentTheme.surface,
              borderColor: currentTheme.border,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={[styles.iconHalo, { backgroundColor: accentSoft }]}>
            <View style={[styles.iconInner, { backgroundColor: accentColor }]}>
              <MaterialCommunityIcons
                name={isForce ? 'shield-sync-outline' : 'rocket-launch-outline'}
                size={28}
                color={currentTheme.white}
              />
            </View>
          </View>

          <BadgeTag
            label={isForce ? 'REQUIRED UPDATE' : 'NEW VERSION AVAILABLE'}
            tone={isForce ? 'warning' : 'primary'}
            icon={
              <Feather
                name={isForce ? 'alert-circle' : 'zap'}
                size={12}
                color={accentColor}
              />
            }
            style={{ marginBottom: 12 }}
          />

          <Text style={[styles.title, { color: currentTheme.textPrimary }]}>
            {config.title || (isForce ? 'Update Required' : 'New Update Available')}
          </Text>

          <Text style={[styles.message, { color: currentTheme.textSecondary }]}>
            {config.message}
          </Text>

          <View
            style={[
              styles.versionBar,
              {
                backgroundColor: currentTheme.background,
                borderColor: currentTheme.border,
              },
            ]}
          >
            <View style={styles.versionCol}>
              <Text style={[styles.versionLabel, { color: currentTheme.textSecondary }]}>
                INSTALLED
              </Text>
              <Text style={[styles.versionValue, { color: currentTheme.textPrimary }]}>
                v{config.currentVersion}
              </Text>
            </View>

            <Feather name="arrow-right" size={16} color={accentColor} />

            <View style={[styles.versionCol, { alignItems: 'flex-end' }]}>
              <Text style={[styles.versionLabel, { color: currentTheme.textSecondary }]}>
                LATEST
              </Text>
              <Text style={[styles.versionValue, { color: accentColor }]}>
                v{config.latestVersion}
              </Text>
            </View>
          </View>

          {Array.isArray(config.releaseNotes) && config.releaseNotes.length > 0 ? (
            <View
              style={[
                styles.notesBox,
                {
                  backgroundColor: currentTheme.background,
                  borderColor: currentTheme.border,
                },
              ]}
            >
              <Text style={[styles.notesHeader, { color: currentTheme.textPrimary }]}>
                What's New
              </Text>
              <ScrollView
                style={styles.notesScroll}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
              >
                {config.releaseNotes.map((note, idx) => (
                  <View key={`${idx}-${note}`} style={styles.noteRow}>
                    <Feather
                      name="check-circle"
                      size={14}
                      color={currentTheme.success}
                      style={{ marginTop: 2 }}
                    />
                    <Text style={[styles.noteText, { color: currentTheme.textSecondary }]}>
                      {note}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {linkError ? (
            <View
              style={[
                styles.errorBanner,
                { backgroundColor: currentTheme.errorSoft },
              ]}
            >
              <Text style={[styles.errorText, { color: currentTheme.error }]}>
                {linkError}
              </Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            <CustomButton
              title={config.updateButtonLabel || 'Update Now'}
              variant="primary"
              isLoading={openingStore}
              onPressFunction={handleUpdatePress}
              icon={<Feather name="download-cloud" size={18} color={currentTheme.white} />}
            />

            {!isForce ? (
              <CustomButton
                title={config.laterButtonLabel || 'Later'}
                variant="ghost"
                size="sm"
                onPressFunction={onLater}
              />
            ) : (
              <Text style={[styles.forceNote, { color: currentTheme.textSecondary }]}>
                This update is required to continue using RentWise.
              </Text>
            )}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export const GlobalAppUpdateModal: React.FC = () => {
  const [updateState, setUpdateState] = useState(() => {
    const snap = getAppStateSnapshot();
    return {
      appUpdate: snap.appUpdate,
      visible: snap.isUpdateModalVisible,
    };
  });

  useEffect(() => {
    return subscribeAppState(snap => {
      setUpdateState(prev =>
        prev.appUpdate === snap.appUpdate && prev.visible === snap.isUpdateModalVisible
          ? prev
          : {
              appUpdate: snap.appUpdate,
              visible: snap.isUpdateModalVisible,
            }
      );
    });
  }, []);

  return (
    <AppUpdateModal
      visible={updateState.visible}
      config={updateState.appUpdate}
      onUpdateNow={() => openUpdateStoreUrl(updateState.appUpdate?.updateUrl)}
      onLater={() => {
        dismissOptionalUpdate().catch(() => {});
      }}
    />
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 26,
    padding: 24,
    borderWidth: 1,
    alignItems: 'center',
    elevation: 14,
  },
  iconHalo: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  iconInner: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 16,
  },
  versionBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  versionCol: {
    gap: 2,
  },
  versionLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  versionValue: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  notesBox: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  notesHeader: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  notesScroll: {
    maxHeight: 130,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  noteText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  errorBanner: {
    width: '100%',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    gap: 8,
  },
  forceNote: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
  },
});
