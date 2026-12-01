import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
  },
  sub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    marginTop: 2,
  },
  compBox: {
    marginTop: 16,
  },
  compHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  compLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  compPct: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  statVal: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18,
  },
  statLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    marginTop: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  menuTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  menuSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
});

export default styles;
