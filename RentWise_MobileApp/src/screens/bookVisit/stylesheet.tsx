import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  propHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  propTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
  },
  propSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 3,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  fieldLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    marginTop: 16,
    marginBottom: 8,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});

export default styles;
