import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  privTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  privSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
  },
  prof: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  budget: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    marginTop: 3,
  },
  bio: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
});

export default styles;
