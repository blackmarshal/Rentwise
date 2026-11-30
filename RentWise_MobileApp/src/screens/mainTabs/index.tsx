import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useAppState } from '../../context/AppStateContext';
import { CustomTabBar } from '../../components';
import { MotionTiming } from '../../utils/Animations';
import HomeFeedScreen from '../home';
import ExploreScreen from '../explore';
import CompareScreen from '../compare';
import SavedScreen from '../saved';
import ProfileScreen from '../profile';

const MainTabsScreen = ({ navigation }: any) => {
  const { activeTab, setActiveTab, compareIds, savedIds } = useAppState();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    fadeAnim.setValue(0.85);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: MotionTiming.fast,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [activeTab, fadeAnim]);

  const renderTab = () => {
    switch (activeTab) {
      case 'Home':
        return <HomeFeedScreen navigation={navigation} />;
      case 'Explore':
        return <ExploreScreen navigation={navigation} />;
      case 'Compare':
        return <CompareScreen navigation={navigation} />;
      case 'Saved':
        return <SavedScreen navigation={navigation} />;
      case 'Profile':
        return <ProfileScreen navigation={navigation} />;
      default:
        return <HomeFeedScreen navigation={navigation} />;
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        {renderTab()}
      </Animated.View>
      <CustomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        compareCount={compareIds.length}
        savedCount={savedIds.length}
      />
    </View>
  );
};

export default MainTabsScreen;
