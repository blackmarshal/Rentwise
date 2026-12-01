import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  topBadge: {
    marginTop: 18,
    marginBottom: 14,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 30,
  },
  subTitle: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
  },
  infoNote: {
    marginTop: 12,
  },
  errorBanner: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    gap: 12,
  },
  line: {
    flex: 1,
    height: 1,
  },
  orText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  footer: {
    gap: 12,
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupPrompt: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
  signupLink: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
  },
});

export default styles;
