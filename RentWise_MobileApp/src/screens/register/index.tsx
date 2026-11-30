import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  CustomButton,
  CustomInput,
  ScreenContainer,
} from '../../components';

const RegistrationScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { user, updateUser } = useAppState();

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [age, setAge] = useState(user.age);
  const [gender, setGender] = useState(user.gender);
  const [role, setRole] = useState<'Tenant' | 'Owner'>(user.role);
  const [profession, setProfession] = useState(user.profession);
  const [email, setEmail] = useState(user.email);
  const [photoUploaded, setPhotoUploaded] = useState(false);

  const handleSubmit = () => {
    updateUser({
      name: name.trim() || user.name,
      phone: phone.trim() || user.phone,
      age: age.trim() || user.age,
      gender,
      role,
      profession: profession.trim() || user.profession,
      email: email.trim() || user.email,
      landlordMode: role === 'Owner',
    });
    navigation.navigate('otpVerify', {
      phone: `+91 ${phone.trim() || user.phone}`,
      nextRoute: 'onboarding',
    });
  };

  return (
    <ScreenContainer
      scrollable
      keyboardAware
      surfaceBackground
      footer={
        <View style={styles.footer}>
          <CustomButton title="Create my account" onPressFunction={handleSubmit} />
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
          onPress={() => setPhotoUploaded(prev => !prev)}
          activeOpacity={0.8}
          style={[
            styles.profileContainer,
            {
              backgroundColor: currentTheme.background,
              borderColor: photoUploaded ? currentTheme.success : currentTheme.border,
            },
          ]}
        >
          <View
            style={[
              styles.imageContainer,
              {
                backgroundColor: photoUploaded ? currentTheme.successSoft : currentTheme.primarySoft,
                borderColor: photoUploaded ? currentTheme.success : currentTheme.primary,
              },
            ]}
          >
            <Feather
              name={photoUploaded ? 'check' : 'camera'}
              color={photoUploaded ? currentTheme.success : currentTheme.primary}
              size={22}
            />
            {!photoUploaded && (
              <View style={[styles.plusBadge, { backgroundColor: currentTheme.primary }]}>
                <Feather name="plus" color={currentTheme.white} size={13} />
              </View>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.imageTitle, { color: currentTheme.textPrimary }]}>
              {photoUploaded ? 'Profile photo ready' : 'Upload profile photo'}
            </Text>
            <Text style={[styles.imageSub, { color: currentTheme.textSecondary }]}>
              Helps landlords trust you 3x faster
            </Text>
          </View>
        </TouchableOpacity>
      </AnimatedEntrance>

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
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
  },
  subTitle: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    marginTop: 4,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 18,
    marginBottom: 8,
  },
  imageContainer: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  plusBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
  },
  imageSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    gap: 12,
  },
  signInRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  prompt: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
  link: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
  },
});

export default RegistrationScreen;
