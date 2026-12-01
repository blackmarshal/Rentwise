import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  iconAction: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryWrap: {
    position: 'relative',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  walkthroughBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  walkthroughText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  topBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  propTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  addressText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 10,
    flexWrap: 'wrap',
    gap: 6,
  },
  priceBig: {
    fontFamily: FontFamily.extraBold,
    fontSize: 24,
  },
  priceUnit: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
  },
  amenityWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ruleDivider: {
    height: 1,
    marginVertical: 14,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  ruleText: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ownerName: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  ownerSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  chatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  chatPillText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
  },
  reviewBox: {
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  revAuthor: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  revMeta: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  revBody: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  videoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  videoThumbWrap: {
    width: 84,
    height: 60,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoThumb: {
    width: '100%',
    height: '100%',
  },
  videoPlayCircle: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  videoSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  videoHeroPreview: {
    width: '100%',
    height: 170,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  videoModalPlayBtn: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoClipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  videoModalNote: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  stickyFooter: {
    flexDirection: 'row',
    gap: 10,
  },
});

export default styles;
