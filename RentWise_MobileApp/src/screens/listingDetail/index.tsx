import React, { useState } from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  Avatar,
  BadgeTag,
  CostBreakdownCard,
  CustomButton,
  CustomModalDialog,
  RentScoreBadge,
  RentScoreBreakdownBars,
  ScreenContainer,
  SectionCard,
  formatINR,
} from '../../components';

const { width } = Dimensions.get('window');

const ListingDetailScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { properties, savedIds, toggleSaved, compareIds, toggleCompare } = useAppState();
  const propertyId = route?.params?.propertyId || properties[0]?.id;
  const property = properties.find(p => p.id === propertyId) || properties[0];

  const [activePhoto, setActivePhoto] = useState(0);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  const isSaved = savedIds.includes(property.id);
  const isCompared = compareIds.includes(property.id);

  return (
    <ScreenContainer
      title={property.title}
      subtitle={property.locality}
      onBack={() => navigation.goBack()}
      scrollable
      noHorizontalPadding
      rightAction={
        <TouchableOpacity
          onPress={() => toggleSaved(property.id)}
          style={[
            styles.iconAction,
            { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
          ]}
        >
          <MaterialCommunityIcons
            name={isSaved ? 'heart' : 'heart-outline'}
            size={20}
            color={isSaved ? currentTheme.error : currentTheme.textPrimary}
          />
        </TouchableOpacity>
      }
      footer={
        <View style={styles.stickyFooter}>
          <View style={{ flex: 1 }}>
            <CustomButton
              title={isCompared ? 'In Compare' : 'Add to Compare'}
              variant="outline"
              onPressFunction={() => toggleCompare(property.id)}
              icon={
                <MaterialCommunityIcons
                  name={isCompared ? 'check' : 'scale-balance'}
                  size={17}
                  color={currentTheme.primary}
                />
              }
            />
          </View>
          <View style={{ flex: 1 }}>
            <CustomButton
              title="Book a Visit"
              onPressFunction={() => navigation.navigate('bookVisit', { propertyId: property.id })}
            />
          </View>
        </View>
      }
    >
      <View style={styles.galleryWrap}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={e => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / width);
            setActivePhoto(idx);
          }}
        >
          {property.photos.map((uri, i) => (
            <FastImage
              key={`${uri}-${i}`}
              source={{ uri }}
              style={{ width, height: 245 }}
              resizeMode={FastImage.resizeMode.cover}
            />
          ))}
        </ScrollView>

        <View style={styles.dotsRow}>
          {property.photos.map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    idx === activePhoto ? currentTheme.white : 'rgba(255,255,255,0.45)',
                  width: idx === activePhoto ? 18 : 6,
                },
              ]}
            />
          ))}
        </View>

        {property.videoWalkthrough ? (
          <TouchableOpacity
            onPress={() => setVideoModalOpen(true)}
            style={[styles.walkthroughBtn, { backgroundColor: currentTheme.overlay }]}
          >
            <Feather name="play-circle" size={16} color={currentTheme.white} />
            <Text style={[styles.walkthroughText, { color: currentTheme.white }]}>
              Video Walkthrough Verified
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.body}>
        <AnimatedEntrance index={0}>
          <View style={styles.topBadges}>
            {property.verified ? (
              <BadgeTag
                label="Verified by RentWise"
                tone="success"
                icon={<MaterialCommunityIcons name="check-decagram" size={13} color={currentTheme.success} />}
              />
            ) : null}
            <BadgeTag label={property.roomType} tone="primary" />
            <BadgeTag label={property.moveInReadiness} tone="neutral" />
          </View>

          <Text style={[styles.propTitle, { color: currentTheme.textPrimary }]}>
            {property.title}
          </Text>
          <View style={styles.addressRow}>
            <Feather name="map-pin" size={14} color={currentTheme.primary} />
            <Text style={[styles.addressText, { color: currentTheme.textSecondary }]}>
              {property.address} · {property.distanceKm} km ({property.commuteMinutes} min)
            </Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={[styles.priceBig, { color: currentTheme.textPrimary }]}>
              {formatINR(property.cost.baseRent)}
            </Text>
            <Text style={[styles.priceUnit, { color: currentTheme.textSecondary }]}>
              /month base · True cost {formatINR(property.cost.totalMonthlyOutgoing)}
            </Text>
          </View>
        </AnimatedEntrance>

        <AnimatedEntrance index={1} style={{ marginTop: 18 }}>
          <SectionCard title="RENT SCORE BREAKDOWN">
            <View style={{ marginBottom: 14 }}>
              <RentScoreBadge score={property.rentScore} size={58} showLabel />
            </View>
            <RentScoreBreakdownBars breakdown={property.scoreBreakdown} />
          </SectionCard>
        </AnimatedEntrance>

        <AnimatedEntrance index={2} style={{ marginTop: 14 }}>
          <CostBreakdownCard cost={property.cost} />
        </AnimatedEntrance>

        <AnimatedEntrance index={3} style={{ marginTop: 14 }}>
          <SectionCard title="AMENITIES & RULES">
            <View style={styles.amenityWrap}>
              {property.amenities.map(item => (
                <BadgeTag
                  key={item}
                  label={item}
                  tone="primary"
                  icon={<Feather name="check" size={12} color={currentTheme.primary} />}
                />
              ))}
            </View>
            <View style={[styles.ruleDivider, { backgroundColor: currentTheme.border }]} />
            {property.rules.map(rule => (
              <View key={rule} style={styles.ruleRow}>
                <Feather name="info" size={14} color={currentTheme.textSecondary} />
                <Text style={[styles.ruleText, { color: currentTheme.textSecondary }]}>{rule}</Text>
              </View>
            ))}
          </SectionCard>
        </AnimatedEntrance>

        <AnimatedEntrance index={4} style={{ marginTop: 14 }}>
          <SectionCard title="VERIFIED OWNER">
            <View style={styles.ownerRow}>
              <Avatar name={property.owner.name} verified={property.owner.verified} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.ownerName, { color: currentTheme.textPrimary }]}>
                  {property.owner.name}
                </Text>
                <Text style={[styles.ownerSub, { color: currentTheme.textSecondary }]}>
                  {property.owner.responseRate}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('chatRoom', { threadId: 'chat-1' })}
                style={[
                  styles.chatPill,
                  { backgroundColor: currentTheme.primarySoft, borderColor: currentTheme.primary },
                ]}
              >
                <Feather name="message-circle" size={16} color={currentTheme.primary} />
                <Text style={[styles.chatPillText, { color: currentTheme.primary }]}>Chat</Text>
              </TouchableOpacity>
            </View>
          </SectionCard>
        </AnimatedEntrance>

        <AnimatedEntrance index={5} style={{ marginTop: 14 }}>
          <SectionCard title={`TENANT REVIEWS (${property.reviews.length})`} rightLabel={`★ ${property.rating}`}>
            <View style={{ gap: 12 }}>
              {property.reviews.map(rev => (
                <View
                  key={rev.id}
                  style={[styles.reviewBox, { borderBottomColor: currentTheme.border }]}
                >
                  <View style={styles.reviewHeader}>
                    <Text style={[styles.revAuthor, { color: currentTheme.textPrimary }]}>
                      {rev.tenantName}
                    </Text>
                    <Text style={[styles.revMeta, { color: currentTheme.textSecondary }]}>
                      ★ {rev.rating} · {rev.date}
                    </Text>
                  </View>
                  <Text style={[styles.revBody, { color: currentTheme.textSecondary }]}>
                    {rev.comment}
                  </Text>
                </View>
              ))}
            </View>
          </SectionCard>
        </AnimatedEntrance>
      </View>

      <CustomModalDialog
        visible={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        onConfirm={() => setVideoModalOpen(false)}
        title="Walkthrough Video Verified"
        message={`This property passed RentWise's live walkthrough check. Recorded by ${property.owner.name} covering room lighting, washroom hygiene, and building entrance.`}
        confirmLabel="Done"
        cancelLabel="Close"
        icon={<Feather name="video" size={26} color={currentTheme.primary} />}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  iconAction: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryWrap: {
    position: 'relative',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  walkthroughBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  walkthroughText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  topBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  propTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  addressText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 10,
    flexWrap: 'wrap',
    gap: 6,
  },
  priceBig: {
    fontFamily: FontFamily.extraBold,
    fontSize: 24,
  },
  priceUnit: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  amenityWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ruleDivider: {
    height: 1,
    marginVertical: 14,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  ruleText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ownerName: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  ownerSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  chatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  chatPillText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  reviewBox: {
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  revAuthor: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  revMeta: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  revBody: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  stickyFooter: {
    flexDirection: 'row',
    gap: 10,
  },
});

export default ListingDetailScreen;
