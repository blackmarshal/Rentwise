import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  toggleSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  sigPreview: {
    marginTop: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
  },
  sigScript: {
    fontFamily: FontFamily.boldItalic,
    fontSize: 22,
  },
  sigMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },
  sigMetaText: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
  },
});

export default styles;
