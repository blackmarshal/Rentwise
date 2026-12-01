import React, { useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { OnboardingPreferences, PickedMedia } from '../../types';
import { captureImageFromCamera, pickSingleImage } from '../../utils/MediaPicker';
import {
  AnimatedEntrance,
  AnimatedProgressBar,
  Avatar,
  CustomButton,
  CustomInput,
  MediaSourceModal,
  ScreenContainer,
  SectionCard,
  SelectableChip,
} from '../../components';
import * as editProfileController from './editProfileController';
import styles from './stylesheet';

const EditProfileScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const initial = editProfileController.getEditProfileInitialData();

  const [user, setUser] = useState(initial.user);
  const [preferences, setPreferences] = useState<OnboardingPreferences>(initial.preferences);
  const [name, setName] = useState(initial.user.name);
  const [city, setCity] = useState(initial.user.city);
  const [profession, setProfession] = useState(initial.user.profession);
  const [bio, setBio] = useState(initial.user.bio);
  const [localPhotoUri, setLocalPhotoUri] = useState<string | undefined>(undefined);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filledFields = [name, city, profession, bio].filter(v => v.trim().length > 0).length;
  const completeness = (filledFields + 2) / 6;

  const handlePhotoPicked = async (media: PickedMedia | null) => {
    if (!media) return;
    setLocalPhotoUri(media.uri);
    setErrorMsg(null);
    setUploadingPhoto(true);
    try {
      const url = await editProfileController.uploadProfilePhoto(media);
      setUser(prev => ({ ...prev, profilePhoto: url }));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to upload photo right now.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePrefPatch = (patch: Partial<OnboardingPreferences>) => {
    setPreferences(prev => ({ ...prev, ...patch }));
    editProfileController.updatePreferences(patch);
  };

  const handleSave = async () => {
    if (!name.trim() || saving) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      await editProfileController.updateUser({
        name: name.trim(),
        city: city.trim() || user.city,
        profession: profession.trim() || user.profession,
        bio: bio.trim(),
      });
      await editProfileController.updatePreferences(preferences);
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.replace('mainTabs');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer
      title="Edit Profile"
      subtitle="Improve landlord trust & roommate matches"
      onBack={() =>
        navigation.canGoBack() ? navigation.goBack() : navigation.replace('mainTabs')
      }
      scrollable
      keyboardAware
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <CustomButton
              title="Cancel"
              variant="outline"
              onPressFunction={() =>
                navigation.canGoBack() ? navigation.goBack() : navigation.replace('mainTabs')
              }
            />
          </View>
          <View style={{ flex: 1 }}>
            <CustomButton
              title="Save Changes"
              isLoading={saving}
              disabled={!name.trim() || saving || uploadingPhoto}
              onPressFunction={handleSave}
            />
          </View>
        </View>
      }
    >
      <AnimatedEntrance index={0}>
        <SectionCard title="PROFILE PHOTO & COMPLETENESS" rightLabel={`${Math.round(completeness * 100)}%`}>
          <View style={styles.photoRow}>
            <Avatar
              name={name || user.name}
              size={64}
              verified={user.verified}
              imageUri={localPhotoUri || user.profilePhoto}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.photoTitle, { color: currentTheme.textPrimary }]}>
                {uploadingPhoto ? 'Uploading photo...' : 'Profile Photo'}
              </Text>
              <Text style={[styles.photoSub, { color: currentTheme.textSecondary }]}>
                Verified headshot increases landlord reply rate
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setPickerOpen(true)}
              disabled={uploadingPhoto}
              style={[
                styles.changeBtn,
                { backgroundColor: currentTheme.primarySoft, borderColor: currentTheme.primary },
              ]}
            >
              {uploadingPhoto ? (
                <ActivityIndicator size="small" color={currentTheme.primary} />
              ) : (
                <>
                  <Feather name="camera" size={14} color={currentTheme.primary} />
                  <Text style={[styles.changeBtnText, { color: currentTheme.primary }]}>Change</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
          <View style={{ marginTop: 14 }}>
            <AnimatedProgressBar progress={completeness} height={8} />
          </View>
        </SectionCard>
      </AnimatedEntrance>

      {errorMsg ? (
        <View style={[styles.errorBanner, { backgroundColor: currentTheme.errorSoft, borderColor: currentTheme.error }]}>
          <Text style={[styles.errorText, { color: currentTheme.error }]}>{errorMsg}</Text>
        </View>
      ) : null}

      <AnimatedEntrance index={1} style={{ marginTop: 14 }}>
        <SectionCard title="PERSONAL DETAILS">
          <CustomInput inputType="Text" labelText="Full name" value={name} onChangeText={setName} />
          <CustomInput inputType="Text" labelText="Current city" value={city} onChangeText={setCity} />
          <CustomInput
            inputType="Text"
            labelText="Profession / Student status"
            value={profession}
            onChangeText={setProfession}
          />
          <CustomInput
            inputType="Textarea"
            labelText="Bio for roommate matching"
            value={bio}
            onChangeText={setBio}
            numberOfLines={3}
          />
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 14 }}>
        <SectionCard title="LIFESTYLE TAGS (LIVE MATCHING)">
          <Text style={[styles.label, { color: currentTheme.textSecondary }]}>Sleep schedule</Text>
          <View style={styles.chipRow}>
            {(['Night Owl', 'Early Riser', 'Flexible'] as const).map(opt => (
              <SelectableChip
                key={opt}
                label={opt}
                selected={preferences.sleepSchedule === opt}
                onPress={() => handlePrefPatch({ sleepSchedule: opt })}
              />
            ))}
          </View>

          <Text style={[styles.label, { color: currentTheme.textSecondary }]}>Food preference</Text>
          <View style={styles.chipRow}>
            {(['Veg', 'Non-Veg', 'Vegan'] as const).map(opt => (
              <SelectableChip
                key={opt}
                label={opt}
                selected={preferences.diet === opt}
                onPress={() => handlePrefPatch({ diet: opt })}
              />
            ))}
          </View>

          <Text style={[styles.label, { color: currentTheme.textSecondary }]}>Work mode</Text>
          <View style={styles.chipRow}>
            {(['Hybrid', 'WFH', 'Office'] as const).map(opt => (
              <SelectableChip
                key={opt}
                label={opt}
                selected={preferences.workMode === opt}
                onPress={() => handlePrefPatch({ workMode: opt })}
              />
            ))}
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <MediaSourceModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Update Profile Photo"
        onCamera={async () => handlePhotoPicked(await captureImageFromCamera(true))}
        onGallery={async () => handlePhotoPicked(await pickSingleImage(true))}
        onRemove={
          localPhotoUri || user.profilePhoto
            ? () => {
                setLocalPhotoUri(undefined);
                setUser(prev => ({ ...prev, profilePhoto: '' }));
                editProfileController.updateUser({ profilePhoto: '' });
              }
            : undefined
        }
      />
    </ScreenContainer>
  );
};

export default EditProfileScreen;
