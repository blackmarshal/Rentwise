import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  kpiCard: {
    width: '48.5%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  kpiVal: {
    fontFamily: FontFamily.extraBold,
    fontSize: 20,
  },
  kpiLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    marginTop: 4,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  propRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  propName: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  propMeta: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
});

export default styles;
