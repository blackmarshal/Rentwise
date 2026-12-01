import React, { useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { resolveMediaUrl } from '../../networking/Api';
import { PickedMedia } from '../../types';
import { captureImageFromCamera, pickSingleImage } from '../../utils/MediaPicker';
import {
  AnimatedEntrance,
  CustomButton,
  CustomInput,
  MediaSourceModal,
  ScreenContainer,
} from '../../components';
import * as registerController from './registerController';
import styles from './stylesheet';

const RegistrationScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const initialUser = registerController.getInitialUser();
  const isDemoPlaceholder = initialUser.id === 'user-demo-1';

  const [name, setName] = useState(isDemoPlaceholder ? '' : initialUser.name);
  const [phone, setPhone] = useState(isDemoPlaceholder ? '' : initialUser.phone);
  const [age, setAge] = useState(initialUser.age);
  const [gender, setGender] = useState(initialUser.gender);
  const [role, setRole] = useState<'Tenant' | 'Owner'>(initialUser.role);
  const [profession, setProfession] = useState(isDemoPlaceholder ? '' : initialUser.profession);
  const [email, setEmail] = useState(isDemoPlaceholder ? '' : initialUser.email);

  const [pickedPhoto, setPickedPhoto] = useState<PickedMedia | null>(null);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string>(initialUser.profilePhoto || '');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const cleanPhone = phone.replace(/[^0-9]/g, '').slice(0, 10);
  const isFormValid = name.trim().length >= 2 && /^[6-9]\d{9}$/.test(cleanPhone);

  const handleSelectedPhoto = async (media: PickedMedia | null) => {
    if (!media) return;
    setPickedPhoto(media);
    setErrorMsg(null);
    setUploadingPhoto(true);
    try {
      const url = await registerController.uploadProfilePhoto(media);
      setUploadedPhotoUrl(url);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Photo selected locally — upload will retry when online.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async () => {
    if (!isFormValid) {
      setErrorMsg('Please enter your full name and a valid 10-digit mobile number.');
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      let profilePhoto = uploadedPhotoUrl;
      if (pickedPhoto && !profilePhoto) {
        try {
          profilePhoto = await registerController.uploadProfilePhoto(pickedPhoto);
          setUploadedPhotoUrl(profilePhoto);
        } catch {
          // continue registration even if upload couldn't complete
        }
      }

      const cleanEmail = email.trim() || undefined;
      const cleanProfession = profession.trim() || 'Working Professional';
      const res = await registerController.registerAccount({
        name: name.trim(),
        phone: cleanPhone,
        age: age.trim() || '24',
        gender,
        role,
        profession: cleanProfession,
        ...(cleanEmail ? { email: cleanEmail } : {}),
        profilePhoto,
        sendOtp: true,
      });

      navigation.navigate('otpVerify', {
        phone: `+91 ${cleanPhone}`,
        rawPhone: cleanPhone,
        devOtp: res.devOtp,
        pendingUser: {
          name: name.trim(),
          phone: cleanPhone,
          age: age.trim() || '24',
          gender,
          role,
          profession: cleanProfession,
          ...(cleanEmail ? { email: cleanEmail } : {}),
          profilePhoto,
        },
        nextRoute: 'onboarding',
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not create account. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const previewUri = pickedPhoto?.uri || resolveMediaUrl(uploadedPhotoUrl);

  return (
    <ScreenContainer
      scrollable
      keyboardAware
      surfaceBackground
      footer={
        <View style={styles.footer}>
          <CustomButton
            title="Create my account"
            isLoading={submitting}
            disabled={!isFormValid || submitting || uploadingPhoto}
            onPressFunction={handleSubmit}
          />
          <View style={styles.signInRow}>
            <Text style={[styles.prompt, { color: currentTheme.textSecondary }]}>
              Already have an account?{' '}
            </Text>
            <Text
              onPress={() => navigation.replace('login')}
              style={[styles.link, { color: currentTheme.primary }]}
            >
              Sign in
            </Text>
          </View>
        </View>
      }
    >
      <AnimatedEntrance index={0} style={{ marginTop: 12 }}>
        <Text style={[styles.title, { color: currentTheme.textPrimary }]}>Create account</Text>
        <Text style={[styles.subTitle, { color: currentTheme.textSecondary }]}>
          Join 50,000+ renters making smarter decisions
        </Text>
      </AnimatedEntrance>

      <AnimatedEntrance index={1}>
        <TouchableOpacity
          onPress={() => setPickerOpen(true)}
          activeOpacity={0.8}
          style={[
            styles.profileContainer,
            {
              backgroundColor: currentTheme.background,
              borderColor: previewUri ? currentTheme.success : currentTheme.border,
            },
          ]}
        >
          <View
            style={[
              styles.imageContainer,
              {
                backgroundColor: previewUri ? currentTheme.successSoft : currentTheme.primarySoft,
                borderColor: previewUri ? currentTheme.success : currentTheme.primary,
              },
            ]}
          >
            {uploadingPhoto ? (
              <ActivityIndicator size="small" color={currentTheme.primary} />
            ) : previewUri ? (
              <FastImage
                source={{ uri: previewUri }}
                style={styles.avatarPreview}
                resizeMode={FastImage.resizeMode.cover}
              />
            ) : (
              <Feather name="camera" color={currentTheme.primary} size={22} />
            )}
            <View
              style={[
                styles.plusBadge,
                { backgroundColor: previewUri ? currentTheme.success : currentTheme.primary },
              ]}
            >
              <Feather name={previewUri ? 'edit-2' : 'plus'} color={currentTheme.white} size={11} />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.imageTitle, { color: currentTheme.textPrimary }]}>
              {uploadingPhoto
                ? 'Uploading profile photo...'
                : previewUri
                ? 'Profile photo selected'
                : 'Upload profile photo'}
            </Text>
            <Text style={[styles.imageSub, { color: currentTheme.textSecondary }]}>
              {previewUri ? 'Tap to change or retake photo' : 'Camera or gallery · helps landlords trust you 3x faster'}
            </Text>
          </View>
        </TouchableOpacity>
      </AnimatedEntrance>

      {errorMsg ? (
        <View style={[styles.errorBanner, { backgroundColor: currentTheme.errorSoft, borderColor: currentTheme.error }]}>
          <Text style={[styles.errorText, { color: currentTheme.error }]}>{errorMsg}</Text>
        </View>
      ) : null}

      <AnimatedEntrance index={2}>
        <CustomInput
          inputType="Text"
          labelText="Full name"
          placeholder="e.g. Aarav Kulkarni"
          value={name}
          onChangeText={setName}
        />
        <CustomInput
          inputType="Text"
          PhoneEnabled
          countryCode={[{ id: 91, label: '+91', value: '91' }]}
          labelText="Phone number"
          placeholder="10-digit mobile number"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={text => setPhone(text.replace(/[^0-9]/g, '').slice(0, 10))}
        />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <CustomInput
            inputType="Text"
            labelText="Age"
            keyboardType="numeric"
            value={age}
            onChangeText={setAge}
            mainViewStyle={{ flex: 1 }}
          />
          <CustomInput
            inputType="Dropdown"
            mainViewStyle={{ flex: 1 }}
            value={gender}
            onChange={(item: any) => setGender(item.value)}
            data={[
              { label: 'Male', value: 'Male' },
              { label: 'Female', value: 'Female' },
              { label: 'Other', value: 'Other' },
            ]}
            labelText="Gender"
          />
        </View>
        <CustomInput
          inputType="Dropdown"
          value={role}
          onChange={(item: any) => setRole(item.value)}
          data={[
            { label: 'Tenant', value: 'Tenant' },
            { label: 'Owner', value: 'Owner' },
          ]}
          labelText="Role"
        />
        <CustomInput
          inputType="Text"
          labelText="Profession / student status"
          value={profession}
          onChangeText={setProfession}
        />
        <CustomInput
          inputType="Text"
          labelText="Email address"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
      </AnimatedEntrance>

      <MediaSourceModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Profile Photo"
        subtitle="Select a clear headshot for verified landlord & roommate trust"
        onCamera={async () => handleSelectedPhoto(await captureImageFromCamera(true))}
        onGallery={async () => handleSelectedPhoto(await pickSingleImage(true))}
        onRemove={
          previewUri
            ? () => {
                setPickedPhoto(null);
                setUploadedPhotoUrl('');
              }
            : undefined
        }
      />
    </ScreenContainer>
  );
};

export default RegistrationScreen;
