import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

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
  avatarPreview: {
    width: 55,
    height: 55,
    borderRadius: 28,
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
  errorBanner: {
    marginVertical: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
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

export default styles;
