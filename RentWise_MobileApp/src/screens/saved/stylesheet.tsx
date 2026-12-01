import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  folderRow: {
    gap: 8,
    paddingBottom: 14,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  alertText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    flex: 1,
  },
});

export default styles;
