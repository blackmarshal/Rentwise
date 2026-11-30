// import React, { useState, useCallback, useMemo } from 'react';
// import { DrawerActions } from "@react-navigation/native";
// import {
//     StyleSheet,
//     Text,
//     View,
//     TouchableOpacity,
//     Modal,
//     Animated,
// } from "react-native";
// import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
// import MaterialIcons from "react-native-vector-icons/MaterialIcons";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import CurrentThemeProvider from "../utils/CurrentThemeProvider";
// import { GlobalConfig, GlobalData, GlobalIcons } from '../config/constants';
// import { useSelector } from 'react-redux';
// import { getInitials } from '../utils/Utils';

// // Types
// interface HeaderProps {
//     navigation: any;
//     title?: string;
//     isBackButtonVisible?: boolean;
//     backButtonStyle?: any;
//     showLogout?: boolean;
//     isLogoutButtonVisible: boolean;
//     isNotificationVisible: boolean;
//     userInitials?: string;
// }

// interface LogoutModalProps {
//     visible: boolean;
//     onClose: () => void;
//     onConfirm: () => void;
//     theme: any;
// }

// const LogoutModal: React.FC<LogoutModalProps> = ({
//     visible,
//     onClose,
//     onConfirm,
//     theme,
// }) => {
//     const scaleAnim = React.useRef(new Animated.Value(0.92)).current;
//     const fadeAnim = React.useRef(new Animated.Value(0)).current;

//     React.useEffect(() => {
//         if (visible) {
//             Animated.parallel([
//                 Animated.spring(scaleAnim, {
//                     toValue: 1,
//                     tension: 90,
//                     friction: 9,
//                     useNativeDriver: true,
//                 }),
//                 Animated.timing(fadeAnim, {
//                     toValue: 1,
//                     duration: 180,
//                     useNativeDriver: true,
//                 }),
//             ]).start();
//         } else {
//             scaleAnim.setValue(0.92);
//             fadeAnim.setValue(0);
//         }
//     }, [visible]);

//     return (
//         <Modal
//             transparent
//             visible={visible}
//             animationType="none"
//             onRequestClose={onClose}
//             statusBarTranslucent
//         >
//             <Animated.View style={[modalStyles.overlay, { opacity: fadeAnim }]}>
//                 <Animated.View
//                     style={[
//                         modalStyles.card,
//                         {
//                             backgroundColor: theme.Background,
//                             transform: [{ scale: scaleAnim }],
//                             borderColor: theme.BorderColor + '40',
//                         },
//                     ]}
//                 >
//                     {/* Icon */}
//                     <View style={modalStyles.iconWrap}>
//                         <MaterialCommunityIcons name="logout" size={26} color="#ef4444" />
//                     </View>

//                     <Text style={[modalStyles.title, { color: theme.PrimaryText }]}>
//                         Sign out
//                     </Text>
//                     <Text style={[modalStyles.message, { color: theme.TextLabel }]}>
//                         Are you sure you want to sign out? You'll need to log in again to access your account.
//                     </Text>

//                     <View style={modalStyles.row}>
//                         <TouchableOpacity
//                             style={[
//                                 modalStyles.btnCancel,
//                                 { backgroundColor: theme.SurfaceColor || '#f3f4f6', borderColor: theme.BorderColor },
//                             ]}
//                             onPress={onClose}
//                             activeOpacity={0.75}
//                         >
//                             <Text style={[modalStyles.cancelText, { color: theme.TextLabel }]}>
//                                 Cancel
//                             </Text>
//                         </TouchableOpacity>

//                         <TouchableOpacity
//                             style={modalStyles.btnLogout}
//                             onPress={onConfirm}
//                             activeOpacity={0.8}
//                         >
//                             <Text style={modalStyles.logoutText}>Sign out</Text>
//                         </TouchableOpacity>
//                     </View>
//                 </Animated.View>
//             </Animated.View>
//         </Modal>
//     );
// };

// const modalStyles = StyleSheet.create({
//     overlay: {
//         flex: 1,
//         backgroundColor: 'rgba(0,0,0,0.55)',
//         justifyContent: 'center',
//         alignItems: 'center',
//         paddingHorizontal: 24,
//     },
//     card: {
//         width: '100%',
//         maxWidth: 340,
//         borderRadius: 22,
//         padding: 28,
//         alignItems: 'center',
//         borderWidth: 0.5,
//         elevation: 12,
//         shadowColor: '#000',
//         shadowOffset: { width: 0, height: 8 },
//         shadowOpacity: 0.18,
//         shadowRadius: 20,
//     },
//     iconWrap: {
//         width: 58,
//         height: 58,
//         borderRadius: 29,
//         backgroundColor: '#fef2f2',
//         justifyContent: 'center',
//         alignItems: 'center',
//         marginBottom: 18,
//     },
//     title: {
//         fontSize: 19,
//         fontWeight: '600',
//         marginBottom: 10,
//         textAlign: 'center',
//     },
//     message: {
//         fontSize: 14,
//         lineHeight: 22,
//         textAlign: 'center',
//         marginBottom: 26,
//     },
//     row: {
//         flexDirection: 'row',
//         gap: 10,
//         width: '100%',
//     },
//     btnCancel: {
//         flex: 1,
//         paddingVertical: 13,
//         borderRadius: 13,
//         borderWidth: 0.5,
//         alignItems: 'center',
//     },
//     cancelText: {
//         fontSize: 15,
//         fontWeight: '500',
//     },
//     btnLogout: {
//         flex: 1,
//         paddingVertical: 13,
//         borderRadius: 13,
//         backgroundColor: '#ef4444',
//         alignItems: 'center',
//     },
//     logoutText: {
//         fontSize: 15,
//         fontWeight: '600',
//         color: '#fff',
//     },
// });

// const IconBtn: React.FC<{
//     onPress: () => void;
//     children: React.ReactNode;
//     hasBadge?: boolean;
// }> = ({ onPress, children, hasBadge }) => (
//     <TouchableOpacity
//         onPress={onPress}
//         activeOpacity={0.75}
//         hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
//         style={pillStyles.btn}
//     >
//         {children}
//         {hasBadge && <View style={pillStyles.badge} />}
//     </TouchableOpacity>
// );

// const pillStyles = StyleSheet.create({
//     btn: {
//         width: 38,
//         height: 38,
//         borderRadius: 19,
//         backgroundColor: 'rgba(255,255,255,0.15)',
//         justifyContent: 'center',
//         borderWidth: 1.5,
//         borderColor: 'rgba(255,255,255,0.35)',
//         alignItems: 'center',
//     },
//     badge: {
//         position: 'absolute',
//         top: 8,
//         right: 8,
//         width: 8,
//         height: 8,
//         borderRadius: 4,
//         backgroundColor: '#f87171',
//         borderWidth: 1.5,
//         borderColor: 'transparent',
//     },
// });

// const InitialsAvatar: React.FC<{ initials: string; onPress: () => void }> = ({
//     initials,
//     onPress,
// }) => (
//     <TouchableOpacity
//         onPress={onPress}
//         activeOpacity={0.75}
//         hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
//         style={avatarStyles.wrap}
//     >
//         <Text style={avatarStyles.text}>{initials}</Text>
//     </TouchableOpacity>
// );

// const avatarStyles = StyleSheet.create({
//     wrap: {
//         width: 38,
//         height: 38,
//         borderRadius: 19,
//         backgroundColor: 'rgba(255,255,255,0.2)',
//         borderWidth: 1.5,
//         borderColor: 'rgba(255,255,255,0.35)',
//         justifyContent: 'center',
//         alignItems: 'center',
//     },
//     text: {
//         fontSize: 13,
//         fontWeight: '600',
//         color: '#fff',
//         letterSpacing: 0.5,
//     },
// });

// export const Header: React.FC<HeaderProps> = (props) => {
//     const currentTheme = CurrentThemeProvider();
//     const styles = useMemo(() => getStyles(currentTheme), [currentTheme]);
//     const [isLogoutModalVisible, setIsLogoutModalVisible] = useState(false);
//     const loginUserDataReducers = useSelector((state: any) => state.userData.user);

//     const fullName = `${loginUserDataReducers?.first_name ?? ''} ${loginUserDataReducers?.last_name ?? ''}`.trim();
//     const initials = getInitials(fullName) ?? 'PP';

//     const handleLogout = useCallback(async () => {
//         setIsLogoutModalVisible(false);
//         await AsyncStorage.removeItem("isUserLoggedIn");
//         props.navigation.replace("Login");
//     }, [props.navigation]);

//     const openDrawer = useCallback(() => {
//         props.navigation.dispatch(DrawerActions.openDrawer());
//     }, [props.navigation]);

//     const goBack = useCallback(() => {
//         props.navigation.goBack();
//     }, [props.navigation]);

//     const NotifButton = () => (
//         <IconBtn
//             onPress={() => { }}
//             hasBadge={GlobalData.Supervisor.notificationCount > 0}
//         >
//             <MaterialIcons
//                 name={GlobalIcons.Supervisor.notifications}
//                 size={20}
//                 color="#fff"
//             />
//         </IconBtn>
//     );

//     if (props.isBackButtonVisible) {
//         return (
//             <View style={styles.container}>
//                 <View style={styles.inner}>
//                     <IconBtn onPress={goBack}>
//                         <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
//                     </IconBtn>

//                     <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
//                         {props.title ?? ''}
//                     </Text>

//                     {props.isNotificationVisible
//                         ? <NotifButton />
//                         : <View style={{ width: 38 }} />
//                     }
//                 </View>
//             </View>
//         );
//     }
//     return (
//         <View style={styles.container}>
//             <LogoutModal
//                 visible={isLogoutModalVisible}
//                 onClose={() => setIsLogoutModalVisible(false)}
//                 onConfirm={handleLogout}
//                 theme={currentTheme}
//             />

//             <View style={styles.inner}>
//                 <InitialsAvatar initials={initials} onPress={openDrawer} />
//                 <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
//                     {props.title ?? 'Dashboard'}
//                 </Text>
//                 {props.isLogoutButtonVisible ? (
//                     <IconBtn onPress={() => setIsLogoutModalVisible(true)}>
//                         <MaterialCommunityIcons name="logout-variant" size={20} color="#fff" />
//                     </IconBtn>
//                 ) : (
//                     <NotifButton />
//                 )}
//             </View>
//         </View>
//     );
// };

// export const getStyles = (currentTheme: any) =>
//     StyleSheet.create({
//         container: {
//             width: '100%',
//             backgroundColor: currentTheme.PrimaryColor,
//             elevation: 4,
//             shadowColor: '#000',
//             shadowOffset: { width: 0, height: 3 },
//             shadowOpacity: 0.08,
//             shadowRadius: 10,
//         },
//         inner: {
//             flexDirection: 'row',
//             alignItems: 'center',
//             justifyContent: 'space-between',
//             height: 62,
//             paddingHorizontal: 16,
//         },
//         title: {
//             flex: 1,
//             textAlign: 'center',
//             fontSize: 17,
//             fontWeight: '600',
//             color: currentTheme.Background,
//             letterSpacing: 0.2,
//             marginHorizontal: 10,
//         },
//     });

// export const headerOptions = (props: any) => ({
//     headerShown: true,
//     header: () => <Header {...props} />,
//     headerStyle: { elevation: 0, shadowOpacity: 0, height: 62 },
// });

// export const useHeader = (props: any) => {
//     React.useEffect(() => {
//         props.navigation.setOptions(headerOptions(props));
//     }, [props.navigation, props.title]);
// };