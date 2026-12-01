import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import FastImage from 'react-native-fast-image';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { getInitials } from '../utils/Utils';
import { resolveMediaUrl } from '../networking/Api';

interface SectionCardProps {
  title?: string;
  rightLabel?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  noPadding?: boolean;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  rightLabel,
  children,
  style,
  noPadding = false,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  return (
    <View
      style={[
        {
          backgroundColor: currentTheme.surface,
          borderRadius: 18,
          borderWidth: 1,
          borderColor: currentTheme.border,
          padding: noPadding ? 0 : 16,
        },
        style,
      ]}
    >
      {(title || rightLabel) && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
            paddingHorizontal: noPadding ? 16 : 0,
            paddingTop: noPadding ? 14 : 0,
          }}
        >
          {title ? (
            <Text
              style={{
                fontFamily: FontFamily.bold,
                fontSize: 12,
                letterSpacing: 0.6,
                textTransform: 'uppercase',
                color: currentTheme.textSecondary,
              }}
            >
              {title}
            </Text>
          ) : (
            <View />
          )}
          {rightLabel ? (
            <Text
              style={{
                fontFamily: FontFamily.semiBold,
                fontSize: 12,
                color: currentTheme.primary,
              }}
            >
              {rightLabel}
            </Text>
          ) : null}
        </View>
      )}
      {children}
    </View>
  );
};

interface InfoRowProps {
  label: string;
  value: string;
  valueColor?: string;
  showDivider?: boolean;
  icon?: React.ReactNode;
  boldValue?: boolean;
}

export const InfoRow: React.FC<InfoRowProps> = ({
  label,
  value,
  valueColor,
  showDivider = true,
  icon,
  boldValue = true,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  return (
    <View
      style={[
        styles.infoRow,
        showDivider && {
          borderBottomWidth: 1,
          borderBottomColor: currentTheme.border,
        },
      ]}
    >
      <View style={styles.infoLeft}>
        {icon}
        <Text style={[styles.infoLabel, { color: currentTheme.textSecondary }]}>{label}</Text>
      </View>
      <Text
        style={[
          styles.infoValue,
          {
            color: valueColor || currentTheme.textPrimary,
            fontFamily: boldValue ? FontFamily.semiBold : FontFamily.regular,
          },
        ]}
      >
        {value}
      </Text>
    </View>
  );
};

export type BadgeTone = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

interface BadgeTagProps {
  label: string;
  tone?: BadgeTone;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const BadgeTag: React.FC<BadgeTagProps> = ({
  label,
  tone = 'neutral',
  icon,
  style,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();

  const colors = (() => {
    switch (tone) {
      case 'primary':
        return { bg: currentTheme.primarySoft, text: currentTheme.primary };
      case 'success':
        return { bg: currentTheme.successSoft, text: currentTheme.success };
      case 'warning':
        return { bg: currentTheme.warningSoft, text: currentTheme.warning };
      case 'error':
        return { bg: currentTheme.errorSoft, text: currentTheme.error };
      case 'neutral':
      default:
        return { bg: currentTheme.background, text: currentTheme.textSecondary };
    }
  })();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.bg,
          borderColor: tone === 'neutral' ? currentTheme.border : 'transparent',
          borderWidth: tone === 'neutral' ? 1 : 0,
        },
        style,
      ]}
    >
      {icon}
      <Text style={[styles.badgeText, { color: colors.text }]}>{label}</Text>
    </View>
  );
};

interface AvatarProps {
  name: string;
  size?: number;
  verified?: boolean;
  imageUri?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  size = 46,
  verified = false,
  imageUri,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const initials = getInitials(name).slice(0, 2) || 'RW';
  const resolvedUri = resolveMediaUrl(imageUri);
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: currentTheme.primarySoft,
          borderWidth: 1.5,
          borderColor: currentTheme.primary,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {resolvedUri ? (
          <FastImage
            source={{ uri: resolvedUri }}
            style={{ width: size, height: size }}
            resizeMode={FastImage.resizeMode.cover}
          />
        ) : (
          <Text
            style={{
              fontFamily: FontFamily.bold,
              fontSize: Math.round(size * 0.36),
              color: currentTheme.primary,
            }}
          >
            {initials}
          </Text>
        )}
      </View>
      {verified && (
        <View
          style={{
            position: 'absolute',
            right: -2,
            bottom: -2,
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: currentTheme.success,
            borderWidth: 2,
            borderColor: currentTheme.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MaterialCommunityIcons name="check" size={10} color={currentTheme.white} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  infoLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    textAlign: 'right',
    marginLeft: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
  },
});
