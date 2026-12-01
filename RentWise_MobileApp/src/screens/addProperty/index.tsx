import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { ALL_AMENITIES } from '../../data/mockData';
import { resolveMediaUrl } from '../../networking/Api';
import { PickedMedia, Property, RoomType } from '../../types';
import { MotionTiming } from '../../utils/Animations';
import {
  captureImageFromCamera,
  captureVideoFromCamera,
  pickMultipleImages,
  pickSingleVideo,
} from '../../utils/MediaPicker';
import {
  AnimatedProgressBar,
  BadgeTag,
  CustomButton,
  CustomInput,
  MediaSourceModal,
  ScreenContainer,
  SectionCard,
  SelectableChip,
} from '../../components';
import * as addPropertyController from './addPropertyController';
import styles from './stylesheet';

const STEP_LABELS = ['Basic Details', 'Pricing', 'Amenities', 'Rules', 'Media & Verify'];
const ROOM_TYPES: RoomType[] = ['PG', 'Single', 'Shared', '1BHK', 'Flat'];

interface PhotoItem {
  id: string;
  uri: string;
  remoteUrl?: string;
  local?: PickedMedia;
}

interface VideoItem {
  id: string;
  uri: string;
  name: string;
  remoteUrl?: string;
  local?: PickedMedia;
}

const AddPropertyScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const editId: string | undefined = route?.params?.propertyId;
  const existing = addPropertyController.getPropertyForEdit(editId);

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState(existing?.title || '');
  const [roomType, setRoomType] = useState<RoomType>(existing?.roomType || 'PG');
  const [locality, setLocality] = useState(existing?.locality || 'Baner, Pune');
  const [address, setAddress] = useState(existing?.address || '');
  const [totalRooms, setTotalRooms] = useState(String(existing?.totalRooms || 10));
  const [availableRooms, setAvailableRooms] = useState(String(existing?.roomsAvailable || 2));

  const [baseRent, setBaseRent] = useState(String(existing?.cost.baseRent || 9000));
  const [deposit, setDeposit] = useState(String(existing?.cost.deposit ?? 9000));
  const [electricity, setElectricity] = useState(String(existing?.cost.electricityEstimate || 500));
  const [maintenance, setMaintenance] = useState(String(existing?.cost.maintenance || 300));

  const [amenities, setAmenities] = useState<string[]>(
    existing?.amenities || ['WiFi', 'CCTV', 'Hot Water']
  );
  const [genderPref, setGenderPref] = useState<'Any' | 'Boys' | 'Girls' | 'Co-living'>(
    existing?.genderPreference || 'Co-living'
  );
  const [foodPolicy, setFoodPolicy] = useState<'Veg' | 'Non-Veg' | 'Any'>(
    existing?.foodType === 'Veg' || existing?.foodType === 'Non-Veg' ? existing.foodType : 'Any'
  );

  const [photoItems, setPhotoItems] = useState<PhotoItem[]>(
    (existing?.photos || []).map((url, idx) => ({
      id: `existing-${idx}`,
      uri: resolveMediaUrl(url),
      remoteUrl: url,
    }))
  );
  const initialVideoUrls = existing?.videos?.length
    ? existing.videos
    : existing?.videoUrl
    ? [existing.videoUrl]
    : [];
  const [videoItems, setVideoItems] = useState<VideoItem[]>(
    initialVideoUrls.map((url, idx) => ({
      id: `existing-vid-${idx}`,
      uri: resolveMediaUrl(url),
      name: `Walkthrough Clip ${idx + 1}.mp4`,
      remoteUrl: url,
    }))
  );
  const [videoReady, setVideoReady] = useState(
    Boolean(existing?.videoWalkthrough || initialVideoUrls.length > 0)
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [videoPickerOpen, setVideoPickerOpen] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stepFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    stepFade.setValue(0);
    Animated.timing(stepFade, {
      toValue: 1,
      duration: MotionTiming.standard,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [step, stepFade]);

  const toggleAmenity = (item: string) => {
    setAmenities(prev =>
      prev.includes(item) ? prev.filter(a => a !== item) : [...prev, item]
    );
  };

  const uploadLocalBatch = async (picked: PickedMedia[]) => {
    if (!picked.length) return;
    setErrorMsg(null);
    const pending: PhotoItem[] = picked.map((m, idx) => ({
      id: `local-${Date.now()}-${idx}`,
      uri: m.uri,
      local: m,
    }));
    setPhotoItems(prev => [...prev, ...pending].slice(0, 8));

    setUploadingPhotos(true);
    try {
      const uploadedUrls = await addPropertyController.uploadPropertyPhotos(picked);
      setPhotoItems(prev => {
        let cursor = 0;
        return prev.map(item => {
          if (pending.some(p => p.id === item.id) && uploadedUrls[cursor]) {
            const url = uploadedUrls[cursor++];
            return { ...item, remoteUrl: url };
          }
          return item;
        });
      });
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'Photos selected locally. Server upload will retry when submitting.'
      );
    } finally {
      setUploadingPhotos(false);
    }
  };

  const removePhoto = (id: string) => {
    setPhotoItems(prev => prev.filter(item => item.id !== id));
  };

  const uploadLocalVideo = async (picked: PickedMedia) => {
    setErrorMsg(null);
    const pending: VideoItem = {
      id: `vid-${Date.now()}`,
      uri: picked.uri,
      name: picked.name || `walkthrough-${Date.now()}.mp4`,
      local: picked,
    };
    setVideoItems(prev => [...prev, pending].slice(0, 3));
    setVideoReady(true);
    setUploadingVideo(true);
    try {
      const remoteUrl = await addPropertyController.uploadPropertyVideo(picked);
      setVideoItems(prev =>
        prev.map(v => (v.id === pending.id ? { ...v, remoteUrl } : v))
      );
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'Video selected locally. Server upload will retry when submitting.'
      );
    } finally {
      setUploadingVideo(false);
    }
  };

  const removeVideo = (id: string) => {
    setVideoItems(prev => {
      const next = prev.filter(v => v.id !== id);
      if (next.length === 0) setVideoReady(false);
      return next;
    });
  };

  const handleSubmit = async () => {
    if (submitting || uploadingPhotos || uploadingVideo) return;
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const unuploaded = photoItems.filter(p => !p.remoteUrl && p.local);
      let finalPhotos = photoItems.map(p => p.remoteUrl).filter((u): u is string => Boolean(u));

      if (unuploaded.length > 0) {
        const uploadedUrls = await addPropertyController.uploadPropertyPhotos(
          unuploaded.map(u => u.local!)
        );
        finalPhotos = [...finalPhotos, ...uploadedUrls];
      }

      if (finalPhotos.length === 0) {
        finalPhotos = ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'];
      }

      const unuploadedVideos = videoItems.filter(v => !v.remoteUrl && v.local);
      const finalVideos = videoItems.map(v => v.remoteUrl).filter((u): u is string => Boolean(u));
      for (const vid of unuploadedVideos) {
        const uploadedUrl = await addPropertyController.uploadPropertyVideo(vid.local!);
        if (uploadedUrl) finalVideos.push(uploadedUrl);
      }

      const hasVideo = videoReady || finalVideos.length > 0;

      const rentNum = Number(baseRent) || 9000;
      const depNum = Number(deposit) || 0;
      const elecNum = Number(electricity) || 0;
      const maintNum = Number(maintenance) || 0;
      const depBurden = Math.round(depNum / 11);

      const payload: Property = {
        id: existing?.id || `prop-${Date.now()}`,
        title: title.trim() || 'New Verified Residency',
        locality: locality.trim() || 'Baner, Pune',
        city: 'Pune',
        address: address.trim() || `${locality.trim() || 'Baner'}, Pune`,
        distanceKm: existing?.distanceKm || 1.0,
        commuteMinutes: existing?.commuteMinutes || 10,
        nearestLandmark: existing?.nearestLandmark || 'Main Market (500m)',
        roomType,
        rentScore: existing?.rentScore || 84,
        scoreBreakdown: existing?.scoreBreakdown || {
          price: 85,
          amenities: 86,
          safety: 84,
          reviews: 80,
        },
        cost: {
          baseRent: rentNum,
          electricityEstimate: elecNum,
          maintenance: maintNum,
          wifi: amenities.includes('WiFi') ? 0 : 400,
          waterAndGenerator: 0,
          deposit: depNum,
          tenancyMonths: 11,
          depositBurdenPerMonth: depBurden,
          totalMonthlyOutgoing: rentNum + elecNum + maintNum + depBurden,
        },
        amenities,
        tags: [
          'Move-in Ready',
          ...(depNum === 0 ? ['No Deposit'] : []),
          ...(hasVideo ? ['Video Verified'] : []),
        ],
        verified: true,
        videoWalkthrough: hasVideo,
        videoUrl: finalVideos[0] || '',
        videos: finalVideos,
        foodIncluded: amenities.includes('Food'),
        foodType: foodPolicy,
        moveInReadiness: 'Immediate',
        genderPreference: genderPref,
        status: existing?.status || 'Available',
        roomsAvailable: Number(availableRooms) || 1,
        totalRooms: Number(totalRooms) || 10,
        views7d: existing?.views7d || 18,
        enquiriesCount: existing?.enquiriesCount || 2,
        comparesCount: existing?.comparesCount || 3,
        visitsCount: existing?.visitsCount || 1,
        rating: existing?.rating || 4.5,
        reviews: existing?.reviews || [],
        owner: existing?.owner || {
          id: 'own-self',
          name: 'Property Owner',
          verified: true,
          responseRate: 'Replies in ~15 mins',
          phone: '+91 98765 43210',
        },
        rules: ['1 month notice period', `Food policy: ${foodPolicy}`],
        photos: finalPhotos,
      };

      if (existing) {
        await addPropertyController.updateProperty(existing.id, payload);
      } else {
        await addPropertyController.addProperty(payload);
      }
      navigation.goBack();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to submit property. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer
      title={existing ? 'Edit Property' : 'Add Property'}
      subtitle={`Step ${step} of 5 · ${STEP_LABELS[step - 1]}`}
      onBack={() => (step > 1 ? setStep(step - 1) : navigation.goBack())}
      scrollable
      keyboardAware
      footer={
        <CustomButton
          title={
            step < 5
              ? 'Next Step'
              : existing
              ? 'Save Listing Changes'
              : 'Submit to Verification Queue'
          }
          isLoading={submitting}
          disabled={submitting || uploadingPhotos || uploadingVideo}
          onPressFunction={() => (step < 5 ? setStep(step + 1) : handleSubmit())}
        />
      }
    >
      <View style={{ marginBottom: 14 }}>
        <AnimatedProgressBar progress={step / 5} height={7} />
      </View>

      {errorMsg ? (
        <View
          style={[
            styles.errorBanner,
            { backgroundColor: currentTheme.errorSoft, borderColor: currentTheme.error },
          ]}
        >
          <Text style={[styles.errorText, { color: currentTheme.error }]}>{errorMsg}</Text>
        </View>
      ) : null}

      <Animated.View style={{ opacity: stepFade }}>
        {step === 1 ? (
          <SectionCard title="STEP 1 · BASIC DETAILS">
            <CustomInput
              inputType="Text"
              labelText="Property name"
              placeholder="e.g. Sunshine Residency PG"
              value={title}
              onChangeText={setTitle}
            />
            <CustomInput inputType="Text" labelText="Locality / Area" value={locality} onChangeText={setLocality} />
            <CustomInput
              inputType="Text"
              labelText="Full street address"
              placeholder="Street, landmark & pin"
              value={address}
              onChangeText={setAddress}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <CustomInput
                inputType="Text"
                labelText="Total rooms"
                keyboardType="numeric"
                value={totalRooms}
                onChangeText={setTotalRooms}
                mainViewStyle={{ flex: 1 }}
              />
              <CustomInput
                inputType="Text"
                labelText="Available"
                keyboardType="numeric"
                value={availableRooms}
                onChangeText={setAvailableRooms}
                mainViewStyle={{ flex: 1 }}
              />
            </View>
            <Text style={[styles.label, { color: currentTheme.textPrimary }]}>Property Type</Text>
            <View style={styles.wrapRow}>
              {ROOM_TYPES.map(rt => (
                <SelectableChip
                  key={rt}
                  label={rt}
                  selected={roomType === rt}
                  onPress={() => setRoomType(rt)}
                />
              ))}
            </View>
          </SectionCard>
        ) : null}

        {step === 2 ? (
          <SectionCard title="STEP 2 · TRANSPARENT PRICING">
            <CustomInput
              inputType="Text"
              labelText="Monthly base rent (₹)"
              keyboardType="numeric"
              value={baseRent}
              onChangeText={setBaseRent}
            />
            <CustomInput
              inputType="Text"
              labelText="Security deposit (₹)"
              keyboardType="numeric"
              value={deposit}
              onChangeText={setDeposit}
            />
            <CustomInput
              inputType="Text"
              labelText="Avg. monthly electricity (₹)"
              keyboardType="numeric"
              value={electricity}
              onChangeText={setElectricity}
            />
            <CustomInput
              inputType="Text"
              labelText="Monthly maintenance (₹)"
              keyboardType="numeric"
              value={maintenance}
              onChangeText={setMaintenance}
            />
          </SectionCard>
        ) : null}

        {step === 3 ? (
          <SectionCard title="STEP 3 · AMENITIES">
            <View style={styles.wrapRow}>
              {ALL_AMENITIES.map(item => (
                <SelectableChip
                  key={item}
                  label={item}
                  selected={amenities.includes(item)}
                  onPress={() => toggleAmenity(item)}
                />
              ))}
            </View>
          </SectionCard>
        ) : null}

        {step === 4 ? (
          <SectionCard title="STEP 4 · HOUSE RULES & PREFERENCES">
            <Text style={[styles.label, { color: currentTheme.textPrimary }]}>Gender Preference</Text>
            <View style={styles.wrapRow}>
              {(['Co-living', 'Boys', 'Girls', 'Any'] as const).map(g => (
                <SelectableChip
                  key={g}
                  label={g}
                  selected={genderPref === g}
                  onPress={() => setGenderPref(g)}
                />
              ))}
            </View>
            <Text style={[styles.label, { color: currentTheme.textPrimary }]}>Food Policy</Text>
            <View style={styles.wrapRow}>
              {(['Any', 'Veg', 'Non-Veg'] as const).map(f => (
                <SelectableChip
                  key={f}
                  label={f}
                  selected={foodPolicy === f}
                  onPress={() => setFoodPolicy(f)}
                />
              ))}
            </View>
          </SectionCard>
        ) : null}

        {step === 5 ? (
          <SectionCard
            title="STEP 5 · MEDIA & WALKTHROUGH CHECK"
            rightLabel={`${photoItems.length}/8 photos`}
          >
            <TouchableOpacity
              onPress={() => setPickerOpen(true)}
              disabled={uploadingPhotos}
              style={[
                styles.uploadTile,
                {
                  backgroundColor:
                    photoItems.length > 0 ? currentTheme.successSoft : currentTheme.background,
                  borderColor:
                    photoItems.length > 0 ? currentTheme.success : currentTheme.border,
                },
              ]}
            >
              {uploadingPhotos ? (
                <ActivityIndicator size="small" color={currentTheme.primary} />
              ) : (
                <MaterialCommunityIcons
                  name={photoItems.length > 0 ? 'image-check-outline' : 'camera-plus-outline'}
                  size={24}
                  color={photoItems.length > 0 ? currentTheme.success : currentTheme.primary}
                />
              )}
              <View style={{ flex: 1 }}>
                <Text style={[styles.uploadTitle, { color: currentTheme.textPrimary }]}>
                  {uploadingPhotos
                    ? 'Uploading selected photos...'
                    : photoItems.length > 0
                    ? `${photoItems.length} Property Photo${photoItems.length > 1 ? 's' : ''} Ready`
                    : 'Select Property Photos'}
                </Text>
                <Text style={[styles.uploadSub, { color: currentTheme.textSecondary }]}>
                  Camera or multi-select from gallery (max 8 photos)
                </Text>
              </View>
              <BadgeTag
                label={photoItems.length > 0 ? 'Add more' : 'Tap to add'}
                tone={photoItems.length > 0 ? 'success' : 'primary'}
              />
            </TouchableOpacity>

            {photoItems.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.thumbRow}
              >
                {photoItems.map(item => (
                  <View key={item.id} style={styles.thumbWrap}>
                    <FastImage
                      source={{ uri: item.uri }}
                      style={[styles.thumbImg, { borderColor: currentTheme.border }]}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                    <TouchableOpacity
                      onPress={() => removePhoto(item.id)}
                      style={[styles.removeBtn, { backgroundColor: currentTheme.error }]}
                    >
                      <Feather name="x" size={12} color={currentTheme.white} />
                    </TouchableOpacity>
                    {item.remoteUrl ? (
                      <View style={[styles.syncedDot, { backgroundColor: currentTheme.success }]}>
                        <Feather name="check" size={10} color={currentTheme.white} />
                      </View>
                    ) : null}
                  </View>
                ))}
              </ScrollView>
            ) : null}

            <TouchableOpacity
              onPress={() => setVideoPickerOpen(true)}
              disabled={uploadingVideo}
              style={[
                styles.uploadTile,
                {
                  marginTop: 12,
                  backgroundColor:
                    videoItems.length > 0 || videoReady
                      ? currentTheme.successSoft
                      : currentTheme.background,
                  borderColor:
                    videoItems.length > 0 || videoReady
                      ? currentTheme.success
                      : currentTheme.border,
                },
              ]}
            >
              {uploadingVideo ? (
                <ActivityIndicator size="small" color={currentTheme.primary} />
              ) : (
                <MaterialCommunityIcons
                  name={
                    videoItems.length > 0 || videoReady
                      ? 'video-check-outline'
                      : 'video-plus-outline'
                  }
                  size={24}
                  color={
                    videoItems.length > 0 || videoReady
                      ? currentTheme.success
                      : currentTheme.primary
                  }
                />
              )}
              <View style={{ flex: 1 }}>
                <Text style={[styles.uploadTitle, { color: currentTheme.textPrimary }]}>
                  {uploadingVideo
                    ? 'Uploading walkthrough video...'
                    : videoItems.length > 0
                    ? `${videoItems.length} Walkthrough Video${videoItems.length > 1 ? 's' : ''} Attached`
                    : 'Upload Walkthrough Video'}
                </Text>
                <Text style={[styles.uploadSub, { color: currentTheme.textSecondary }]}>
                  Record or pick room tour MP4 (earns Verified badge)
                </Text>
              </View>
              <BadgeTag
                label={videoItems.length > 0 ? 'Add Clip' : 'Upload MP4'}
                tone={videoItems.length > 0 || videoReady ? 'success' : 'primary'}
              />
            </TouchableOpacity>

            {videoItems.length > 0 ? (
              <View style={styles.videoClipList}>
                {videoItems.map((vid, idx) => (
                  <View
                    key={vid.id}
                    style={[
                      styles.videoClipRow,
                      {
                        backgroundColor: currentTheme.background,
                        borderColor: currentTheme.border,
                      },
                    ]}
                  >
                    <TouchableOpacity
                      onPress={() => Linking.openURL(vid.uri).catch(() => {})}
                      style={[styles.syncedDot, { position: 'relative', bottom: 0, left: 0, backgroundColor: currentTheme.primary }]}
                    >
                      <Feather name="play" size={10} color={currentTheme.white} />
                    </TouchableOpacity>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.videoClipName, { color: currentTheme.textPrimary }]}
                        numberOfLines={1}
                      >
                        Clip {idx + 1}: {vid.name}
                      </Text>
                      <Text style={[styles.videoClipStatus, { color: currentTheme.textSecondary }]}>
                        {vid.remoteUrl ? 'Synced to RentWise server' : 'Pending upload'}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => removeVideo(vid.id)}
                      style={[
                        styles.removeBtn,
                        { position: 'relative', top: 0, right: 0, backgroundColor: currentTheme.error },
                      ]}
                    >
                      <Feather name="x" size={12} color={currentTheme.white} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : null}
          </SectionCard>
        ) : null}
      </Animated.View>

      <MediaSourceModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Add Property Photos"
        subtitle="Select multiple clear room & building photos"
        galleryLabel="Choose Multiple from Gallery"
        onCamera={async () => {
          const captured = await captureImageFromCamera(false);
          if (captured) await uploadLocalBatch([captured]);
        }}
        onGallery={async () => {
          const remaining = Math.max(1, 8 - photoItems.length);
          const picked = await pickMultipleImages(remaining);
          if (picked.length > 0) await uploadLocalBatch(picked);
        }}
      />

      <MediaSourceModal
        visible={videoPickerOpen}
        onClose={() => setVideoPickerOpen(false)}
        title="Add Walkthrough Video"
        subtitle="Upload an MP4 room & common area walkthrough (max 3 clips)"
        cameraLabel="Record Walkthrough Video"
        cameraSubtitle="Record a quick video tour using your camera"
        galleryLabel="Choose Video from Gallery"
        gallerySubtitle="Select an MP4/MOV walkthrough clip from storage"
        cameraIcon="video"
        galleryIcon="film"
        onCamera={async () => {
          const captured = await captureVideoFromCamera();
          if (captured) await uploadLocalVideo(captured);
        }}
        onGallery={async () => {
          const picked = await pickSingleVideo();
          if (picked) await uploadLocalVideo(picked);
        }}
      />
    </ScreenContainer>
  );
};

export default AddPropertyScreen;
