import { useContext } from 'react'
import * as Colors from '../styles/colors'
import { ThemeContext } from './ThemeContext'

const CurrentThemeProvider  = () => {
    const theme = Colors.lightTheme
    const { currentTheme = { theme } } = useContext<any>(ThemeContext)
    return currentTheme
}

export default CurrentThemeProvider