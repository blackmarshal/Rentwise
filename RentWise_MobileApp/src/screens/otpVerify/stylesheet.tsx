import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  iconBadge: {
    width: 68,
    height: 68,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
  },
  phoneRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  sub: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
  },
  changeLink: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  errorBanner: {
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    marginBottom: 20,
  },
  resendLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
  resendAction: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
  },
  autoReadBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  autoTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  autoSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
});

export default styles;
