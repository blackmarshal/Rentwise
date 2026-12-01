import { StyleSheet } from 'react-native';
import { FontFamily } from '../../styles/fonts';

const styles = StyleSheet.create({
  loaderWrap: {
    alignItems: 'center',
    marginTop: 10,
  },
  statusErrorText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  statusNoteText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
});

export default styles;
