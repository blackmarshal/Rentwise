import { createContext } from 'react';
import * as Colors from '../styles/colors'
var currentTheme = Colors.lightTheme
export const ThemeContext = createContext<any>(null);