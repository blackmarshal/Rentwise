import React from 'react';
import { Animated, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { Property } from '../types';
import { usePressScaleAnimation } from '../utils/Animations';
import { BadgeTag } from './SectionCard';
import { RentScoreBadge } from './RentScoreBadge';
import { formatINR } from './CostBreakdownCard';
import { resolveMediaUrl } from '../networking/Api';

interface PropertyCardProps {
  property: Property;
  onPress: () => void;
  isSaved?: boolean;
  onToggleSave?: () => void;
  isCompared?: boolean;
  onToggleCompare?: () => void;
  compact?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = React.memo(({
  property,
  onPress,
  isSaved = false,
  onToggleSave,
  isCompared = false,
  onToggleCompare,
  compact = false,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { scale, onPressIn, onPressOut } = usePressScaleAnimation(0.985);

  return (
    <Animated.View style={{ transform: [{ scale }], marginBottom: 14 }}>
      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={onPress}
        style={[
          styles.card,
          {
            backgroundColor: currentTheme.surface,
            borderColor: isCompared ? currentTheme.primary : currentTheme.border,
            borderWidth: isCompared ? 1.5 : 1,
          },
        ]}
      >
        <View style={[styles.imageWrap, compact && { height: 140 }]}>
          <FastImage
            source={{
              uri:
                resolveMediaUrl(property.photos?.[0]) ||
                'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
            }}
            style={styles.image}
            resizeMode={FastImage.resizeMode.cover}
          />
          <View style={styles.topBadges}>
            {property.verified ? (
              <BadgeTag
                label="Verified"
                tone="success"
                icon={<MaterialCommunityIcons name="check-decagram" size={12} color={currentTheme.success} />}
                style={{ backgroundColor: currentTheme.surface }}
              />
            ) : (
              <BadgeTag
                label="Pending Check"
                tone="warning"
                style={{ backgroundColor: currentTheme.surface }}
              />
            )}
            {property.priceDropped ? (
              <BadgeTag
                label="Price Drop"
                tone="primary"
                style={{ backgroundColor: currentTheme.surface }}
              />
            ) : null}
          </View>

          {onToggleSave ? (
            <TouchableOpacity
              onPress={onToggleSave}
              activeOpacity={0.8}
              style={[styles.heartBtn, { backgroundColor: currentTheme.surface }]}
            >
              <MaterialCommunityIcons
                name={isSaved ? 'heart' : 'heart-outline'}
                size={20}
                color={isSaved ? currentTheme.error : currentTheme.textPrimary}
              />
            </TouchableOpacity>
          ) : null}

          {property.videoWalkthrough || (property.videos && property.videos.length > 0) ? (
            <View style={[styles.videoChip, { backgroundColor: currentTheme.overlay }]}>
              <Feather name="video" size={12} color={currentTheme.white} />
              <Text style={[styles.videoText, { color: currentTheme.white }]}>
                {property.videos && property.videos.length > 1
                  ? `${property.videos.length} Videos`
                  : property.videos && property.videos.length === 1
                  ? 'Video Tour'
                  : 'Walkthrough'}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.title, { color: currentTheme.textPrimary }]} numberOfLines={1}>
                {property.title}
              </Text>
              <Text style={[styles.sub, { color: currentTheme.textSecondary }]} numberOfLines={1}>
                {property.locality} · {property.distanceKm} km ({property.commuteMinutes} min)
              </Text>
            </View>
            <RentScoreBadge score={property.rentScore} size={48} />
          </View>

          <View style={styles.tagsRow}>
            <BadgeTag label={property.roomType} tone="primary" />
            {property.tags.slice(0, 2).map(tag => (
              <BadgeTag key={tag} label={tag} tone="neutral" />
            ))}
          </View>

          <View style={[styles.priceFooter, { borderTopColor: currentTheme.border }]}>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <Text style={[styles.basePrice, { color: currentTheme.textPrimary }]}>
                  {formatINR(property.cost.baseRent)}
                </Text>
                <Text style={[styles.perMonth, { color: currentTheme.textSecondary }]}>/mo base</Text>
                {property.previousRent ? (
                  <Text style={[styles.strikePrice, { color: currentTheme.textSecondary }]}>
                    {formatINR(property.previousRent)}
                  </Text>
                ) : null}
              </View>
              <Text style={[styles.realCost, { color: currentTheme.primary }]}>
                True monthly cost: {formatINR(property.cost.totalMonthlyOutgoing)}
              </Text>
            </View>

            {onToggleCompare ? (
              <TouchableOpacity
                onPress={onToggleCompare}
                activeOpacity={0.8}
                style={[
                  styles.compareBtn,
                  {
                    backgroundColor: isCompared ? currentTheme.primary : currentTheme.primarySoft,
                    borderColor: currentTheme.primary,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={isCompared ? 'check' : 'scale-balance'}
                  size={15}
                  color={isCompared ? currentTheme.white : currentTheme.primary}
                />
                <Text
                  style={[
                    styles.compareText,
                    { color: isCompared ? currentTheme.white : currentTheme.primary },
                  ]}
                >
                  {isCompared ? 'Added' : 'Compare'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  imageWrap: {
    height: 175,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  topBadges: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    gap: 6,
  },
  heartBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  videoChip: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  videoText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
  },
  content: {
    padding: 14,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
  },
  sub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    marginTop: 3,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  priceFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  basePrice: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18,
  },
  perMonth: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
  },
  strikePrice: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    textDecorationLine: 'line-through',
  },
  realCost: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    marginTop: 2,
  },
  compareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  compareText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
  },
});
