import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { CustomTabBar } from '../../components';
import { MotionTiming } from '../../utils/Animations';
import HomeFeedScreen from '../home';
import ExploreScreen from '../explore';
import CompareScreen from '../compare';
import ChatListScreen from '../chatList';
import ProfileScreen from '../profile';
import * as mainTabsController from './mainTabsController';
import styles from './stylesheet';

const MainTabsScreen = ({ navigation }: any) => {
  const [tabsState, setTabsState] = useState(() => mainTabsController.getTabsState());
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    return mainTabsController.subscribeTabsState(setTabsState);
  }, []);

  useEffect(() => {
    fadeAnim.setValue(0.85);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: MotionTiming.fast,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [tabsState.activeTab, fadeAnim]);

  const renderTab = () => {
    switch (tabsState.activeTab) {
      case 'Home':
        return <HomeFeedScreen navigation={navigation} />;
      case 'Explore':
        return <ExploreScreen navigation={navigation} />;
      case 'Compare':
        return <CompareScreen navigation={navigation} />;
      case 'Chat':
        return <ChatListScreen navigation={navigation} isTab />;
      case 'Profile':
        return <ProfileScreen navigation={navigation} />;
      default:
        return <HomeFeedScreen navigation={navigation} />;
    }
  };

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {renderTab()}
      </Animated.View>
      <CustomTabBar
        activeTab={tabsState.activeTab}
        onSelectTab={mainTabsController.selectTab}
        compareCount={tabsState.compareCount}
        chatUnreadCount={tabsState.unreadChatCount}
      />
    </View>
  );
};

export default MainTabsScreen;
