import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
  },
  meta: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
});

export default styles;
