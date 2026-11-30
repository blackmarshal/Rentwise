import { View, Text, ScrollView, TextInput } from 'react-native'
import React, { useState } from 'react'
import CurrentThemeProvider from '../../../../utils/CurrentThemeProvider'
import getStyles from './stylesheet'
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons'
import { FontFamily } from '../../../../styles/fonts'
import { FlashList } from "@shopify/flash-list";

const StepOne = () => {
  const currentTheme = CurrentThemeProvider()
  const styles = getStyles(currentTheme)

  const [searchListVisible, setSearchListVisible] = useState(false)

  const DATA = [
    {
      title: "First Item",
    },
    {
      title: "Second Item",
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Where are you looking?</Text>
        <Text style={styles.subTitle}>Find PGs near your workplace</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.locationContainer}>
          <View style={{ width: "20%", justifyContent: "center", alignItems: "center" }}>
            <SimpleLineIcons name="location-pin" color={currentTheme.primary} size={24} />
          </View>
          <View style={{ width: "80%" }}>
            <View style={{ gap: 5 }}>
              <Text style={{ fontFamily: FontFamily.extraBold, color: currentTheme.textSecondary }}>Target area</Text>
              <TextInput style={{ backgroundColor: "yellow", }} />
            </View>
            <View style={{height:"100%", backgroundColor:"red"}}>
              <FlashList
                data={DATA}
                renderItem={({ item }) => <Text>{item.title}</Text>}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

export default StepOne;