import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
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
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    marginTop: 14,
    marginBottom: 8,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  uploadTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  uploadTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  uploadSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  thumbRow: {
    gap: 10,
    paddingTop: 12,
    paddingBottom: 4,
  },
  thumbWrap: {
    position: 'relative',
  },
  thumbImg: {
    width: 84,
    height: 84,
    borderRadius: 12,
    borderWidth: 1,
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncedDot: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoClipList: {
    marginTop: 10,
    gap: 8,
  },
  videoClipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  videoClipName: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  videoClipStatus: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    marginTop: 2,
  },
});

export default styles;
