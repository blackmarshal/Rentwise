import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { ALL_AMENITIES } from '../../data/mockData';
import { useAppState } from '../../context/AppStateContext';
import { Property, RoomType } from '../../types';
import { MotionTiming } from '../../utils/Animations';
import {
  AnimatedProgressBar,
  BadgeTag,
  CustomButton,
  CustomInput,
  ScreenContainer,
  SectionCard,
  SelectableChip,
} from '../../components';

const STEP_LABELS = ['Basic Details', 'Pricing', 'Amenities', 'Rules', 'Media & Verify'];
const ROOM_TYPES: RoomType[] = ['PG', 'Single', 'Shared', '1BHK', 'Flat'];

const AddPropertyScreen = ({ navigation, route }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { properties, addProperty, updateProperty } = useAppState();
  const editId: string | undefined = route?.params?.propertyId;
  const existing = editId ? properties.find(p => p.id === editId) : undefined;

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
  const [photosReady, setPhotosReady] = useState(Boolean(existing));
  const [videoReady, setVideoReady] = useState(existing?.videoWalkthrough ?? true);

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

  const handleSubmit = () => {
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
      scoreBreakdown: existing?.scoreBreakdown || { price: 85, amenities: 86, safety: 84, reviews: 80 },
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
      tags: ['Move-in Ready', ...(depNum === 0 ? ['No Deposit'] : []), ...(videoReady ? ['Video Verified'] : [])],
      verified: true,
      videoWalkthrough: videoReady,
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
      photos: existing?.photos || [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
      ],
    };

    if (existing) {
      updateProperty(existing.id, payload);
    } else {
      addProperty(payload);
    }
    navigation.goBack();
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
          title={step < 5 ? 'Next Step' : existing ? 'Save Listing Changes' : 'Submit to Verification Queue'}
          onPressFunction={() => (step < 5 ? setStep(step + 1) : handleSubmit())}
        />
      }
    >
      <View style={{ marginBottom: 14 }}>
        <AnimatedProgressBar progress={step / 5} height={7} />
      </View>

      <Animated.View style={{ opacity: stepFade }}>
        {step === 1 ? (
          <SectionCard title="STEP 1 · BASIC DETAILS">
            <CustomInput inputType="Text" labelText="Property name" placeholder="e.g. Sunshine Residency PG" value={title} onChangeText={setTitle} />
            <CustomInput inputType="Text" labelText="Locality / Area" value={locality} onChangeText={setLocality} />
            <CustomInput inputType="Text" labelText="Full street address" placeholder="Street, landmark & pin" value={address} onChangeText={setAddress} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <CustomInput inputType="Text" labelText="Total rooms" keyboardType="numeric" value={totalRooms} onChangeText={setTotalRooms} mainViewStyle={{ flex: 1 }} />
              <CustomInput inputType="Text" labelText="Available" keyboardType="numeric" value={availableRooms} onChangeText={setAvailableRooms} mainViewStyle={{ flex: 1 }} />
            </View>
            <Text style={[styles.label, { color: currentTheme.textPrimary }]}>Property Type</Text>
            <View style={styles.wrapRow}>
              {ROOM_TYPES.map(rt => (
                <SelectableChip key={rt} label={rt} selected={roomType === rt} onPress={() => setRoomType(rt)} />
              ))}
            </View>
          </SectionCard>
        ) : null}

        {step === 2 ? (
          <SectionCard title="STEP 2 · TRANSPARENT PRICING">
            <CustomInput inputType="Text" labelText="Monthly base rent (₹)" keyboardType="numeric" value={baseRent} onChangeText={setBaseRent} />
            <CustomInput inputType="Text" labelText="Security deposit (₹)" keyboardType="numeric" value={deposit} onChangeText={setDeposit} />
            <CustomInput inputType="Text" labelText="Avg. monthly electricity (₹)" keyboardType="numeric" value={electricity} onChangeText={setElectricity} />
            <CustomInput inputType="Text" labelText="Monthly maintenance (₹)" keyboardType="numeric" value={maintenance} onChangeText={setMaintenance} />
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
                <SelectableChip key={g} label={g} selected={genderPref === g} onPress={() => setGenderPref(g)} />
              ))}
            </View>
            <Text style={[styles.label, { color: currentTheme.textPrimary }]}>Food Policy</Text>
            <View style={styles.wrapRow}>
              {(['Any', 'Veg', 'Non-Veg'] as const).map(f => (
                <SelectableChip key={f} label={f} selected={foodPolicy === f} onPress={() => setFoodPolicy(f)} />
              ))}
            </View>
          </SectionCard>
        ) : null}

        {step === 5 ? (
          <SectionCard title="STEP 5 · MEDIA & WALKTHROUGH CHECK">
            <TouchableOpacity
              onPress={() => setPhotosReady(prev => !prev)}
              style={[
                styles.uploadTile,
                {
                  backgroundColor: photosReady ? currentTheme.successSoft : currentTheme.background,
                  borderColor: photosReady ? currentTheme.success : currentTheme.border,
                },
              ]}
            >
              <MaterialCommunityIcons
                name={photosReady ? 'image-check-outline' : 'camera-plus-outline'}
                size={24}
                color={photosReady ? currentTheme.success : currentTheme.primary}
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.uploadTitle, { color: currentTheme.textPrimary }]}>
                  {photosReady ? '3+ High-Res Photos Attached' : 'Upload Minimum 3 Property Photos'}
                </Text>
                <Text style={[styles.uploadSub, { color: currentTheme.textSecondary }]}>
                  Auto-checked for blur & resolution
                </Text>
              </View>
              <BadgeTag label={photosReady ? 'Passed' : 'Tap to add'} tone={photosReady ? 'success' : 'primary'} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setVideoReady(prev => !prev)}
              style={[
                styles.uploadTile,
                {
                  marginTop: 12,
                  backgroundColor: videoReady ? currentTheme.successSoft : currentTheme.background,
                  borderColor: videoReady ? currentTheme.success : currentTheme.border,
                },
              ]}
            >
              <MaterialCommunityIcons
                name={videoReady ? 'video-check-outline' : 'video-plus-outline'}
                size={24}
                color={videoReady ? currentTheme.success : currentTheme.primary}
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.uploadTitle, { color: currentTheme.textPrimary }]}>
                  {videoReady ? 'Walkthrough Video Ready' : 'Add Walkthrough Video'}
                </Text>
                <Text style={[styles.uploadSub, { color: currentTheme.textSecondary }]}>
                  Earns the Verified by RentWise badge
                </Text>
              </View>
              <BadgeTag label={videoReady ? 'Verified' : 'Optional'} tone={videoReady ? 'success' : 'neutral'} />
            </TouchableOpacity>
          </SectionCard>
        ) : null}
      </Animated.View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    marginTop: 14,
    marginBottom: 8,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  uploadTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  uploadTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  uploadSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
});

export default AddPropertyScreen;
