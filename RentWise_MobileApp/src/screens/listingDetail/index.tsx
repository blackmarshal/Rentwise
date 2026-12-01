import React, { useEffect, useState } from 'react';
import { Alert, Dimensions, Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { resolveMediaUrl } from '../../networking/Api';
import {
  AnimatedEntrance,
  Avatar,
  BadgeTag,
  BottomSheetModal,
  CostBreakdownCard,
  CustomButton,
  RentScoreBadge,
  RentScoreBreakdownBars,
  ScreenContainer,
  SectionCard,
  SelectableChip,
  formatINR,
} from '../../components';
import * as listingDetailController from './listingDetailController';
import styles from './stylesheet';

const { width } = Dimensions.get('window');

const ListingDetailScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const routePropertyId = route?.params?.propertyId;
  const [state, setState] = useState(() =>
    listingDetailController.getListingDetailState(routePropertyId)
  );
  const [activePhoto, setActivePhoto] = useState(0);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);

  const { property, savedIds, compareIds } = state;
  const propertyVideos = (
    property.videos && property.videos.length > 0
      ? property.videos
      : property.videoUrl
      ? [property.videoUrl]
      : []
  ).map(resolveMediaUrl);
  const activeVideoUrl = propertyVideos[activeVideoIndex] || propertyVideos[0] || '';

  const openVideoPlayer = async (url: string) => {
    if (!url) return;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Unable to Open Video', `Copy video link to play:\n${url}`);
    }
  };

  useEffect(() => {
    setState(listingDetailController.getListingDetailState(routePropertyId));
    return listingDetailController.subscribeListingDetailState(routePropertyId, setState);
  }, [routePropertyId]);

  useEffect(() => {
    if (routePropertyId) {
      listingDetailController.fetchPropertyDetails(routePropertyId);
    }
  }, [routePropertyId]);

  const handleOpenOwnerChat = async () => {
    const thread = await listingDetailController.startChatThread({
      name: property.owner.name,
      roleLabel: property.owner.verified ? 'Verified Landlord' : 'Property Owner',
      propertyTitle: property.title,
      locality: property.locality,
      isLandlord: true,
    });
    navigation.navigate('chatRoom', { threadId: thread.id });
  };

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
          onPress={() => listingDetailController.toggleSaved(property.id)}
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
              onPressFunction={() => listingDetailController.toggleCompare(property.id)}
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
              source={{ uri: resolveMediaUrl(uri) }}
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

        {property.videoWalkthrough || propertyVideos.length > 0 ? (
          <TouchableOpacity
            onPress={() => {
              setActiveVideoIndex(0);
              setVideoModalOpen(true);
            }}
            style={[styles.walkthroughBtn, { backgroundColor: currentTheme.overlay }]}
          >
            <Feather name="play-circle" size={16} color={currentTheme.white} />
            <Text style={[styles.walkthroughText, { color: currentTheme.white }]}>
              {propertyVideos.length > 0
                ? `Watch Video${propertyVideos.length > 1 ? `s (${propertyVideos.length})` : ' Tour'}`
                : 'Video Walkthrough Verified'}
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

        {propertyVideos.length > 0 ? (
          <AnimatedEntrance index={2} style={{ marginTop: 14 }}>
            <SectionCard
              title="VIDEO WALKTHROUGHS"
              rightLabel={`${propertyVideos.length} MP4 clip${propertyVideos.length > 1 ? 's' : ''}`}
            >
              <View style={{ gap: 10 }}>
                {propertyVideos.map((vidUrl, idx) => {
                  const thumb = resolveMediaUrl(
                    property.photos[idx % property.photos.length] || property.photos[0]
                  );
                  return (
                    <TouchableOpacity
                      key={`${vidUrl}-${idx}`}
                      activeOpacity={0.85}
                      onPress={() => {
                        setActiveVideoIndex(idx);
                        setVideoModalOpen(true);
                      }}
                      style={[
                        styles.videoCard,
                        {
                          backgroundColor: currentTheme.background,
                          borderColor: currentTheme.border,
                        },
                      ]}
                    >
                      <View style={styles.videoThumbWrap}>
                        <FastImage
                          source={{ uri: thumb }}
                          style={styles.videoThumb}
                          resizeMode={FastImage.resizeMode.cover}
                        />
                        <View
                          style={[
                            styles.videoPlayCircle,
                            { backgroundColor: currentTheme.overlay },
                          ]}
                        >
                          <Feather name="play" size={15} color={currentTheme.white} />
                        </View>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.videoTitle, { color: currentTheme.textPrimary }]}>
                          {idx === 0
                            ? 'Room & Common Area Walkthrough'
                            : `Additional Tour Clip #${idx + 1}`}
                        </Text>
                        <Text
                          style={[styles.videoSub, { color: currentTheme.textSecondary }]}
                          numberOfLines={1}
                        >
                          Verified by {property.owner.name} · Tap to watch
                        </Text>
                      </View>
                      <Feather name="play-circle" size={20} color={currentTheme.primary} />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </SectionCard>
          </AnimatedEntrance>
        ) : null}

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
                onPress={handleOpenOwnerChat}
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

      <BottomSheetModal
        visible={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        title="Walkthrough Video Tour"
        subtitle={`${property.title} · ${property.locality}`}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => activeVideoUrl && openVideoPlayer(activeVideoUrl)}
          style={styles.videoHeroPreview}
        >
          <FastImage
            source={{
              uri: resolveMediaUrl(
                property.photos[activeVideoIndex % property.photos.length] || property.photos[0]
              ),
            }}
            style={styles.videoThumb}
            resizeMode={FastImage.resizeMode.cover}
          />
          <View style={[styles.videoModalPlayBtn, { backgroundColor: currentTheme.overlay }]}>
            <Feather name="play" size={24} color={currentTheme.white} />
          </View>
        </TouchableOpacity>

        {propertyVideos.length > 1 ? (
          <View style={styles.videoClipRow}>
            {propertyVideos.map((_, idx) => (
              <SelectableChip
                key={`clip-${idx}`}
                label={`Clip ${idx + 1}`}
                selected={idx === activeVideoIndex}
                onPress={() => setActiveVideoIndex(idx)}
              />
            ))}
          </View>
        ) : null}

        <Text style={[styles.videoModalNote, { color: currentTheme.textSecondary }]}>
          {activeVideoUrl
            ? `Verified walkthrough uploaded by ${property.owner.name} covering room lighting, washroom hygiene, and building entrance.`
            : `This property passed RentWise's live walkthrough check. Recorded by ${property.owner.name}.`}
        </Text>

        {activeVideoUrl ? (
          <CustomButton
            title="Play Walkthrough Video"
            onPressFunction={() => openVideoPlayer(activeVideoUrl)}
            icon={<Feather name="play-circle" size={18} color={currentTheme.white} />}
          />
        ) : (
          <CustomButton title="Done" onPressFunction={() => setVideoModalOpen(false)} />
        )}
      </BottomSheetModal>
    </ScreenContainer>
  );
};

export default ListingDetailScreen;
