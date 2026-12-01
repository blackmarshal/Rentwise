import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  clearText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  winnerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  winnerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  winnerSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  attrCol: {
    width: 124,
    padding: 12,
    justifyContent: 'center',
    borderRightWidth: 1,
  },
  valCol: {
    width: 136,
    padding: 12,
    justifyContent: 'center',
    borderRightWidth: 1,
  },
  headerAttr: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
  },
  colTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
  },
  removeLink: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
  },
  attrLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  valText: {
    fontSize: 13,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
});

export default styles;
