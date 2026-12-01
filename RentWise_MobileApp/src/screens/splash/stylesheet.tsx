import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 22,
  },
  heroWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taglineWrap: {
    alignItems: 'center',
    marginTop: 8,
  },
  tagline: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    textAlign: 'center',
  },
  subTagline: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  bootRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
  },
  bootText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  errorBox: {
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    textAlign: 'center',
  },
  footer: {
    gap: 12,
  },
});

export default styles;
