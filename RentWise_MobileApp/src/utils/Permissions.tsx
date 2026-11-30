// import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
// import { Platform } from 'react-native';
// const Permissions = {
//   requestCameraPermission: async () => {
//     if (Platform.OS == "android") {
//       try {
//         const result = await request(PERMISSIONS.ANDROID.CAMERA);
//         if (result === RESULTS.GRANTED) {
//           return true;
//         }
//         return "Camera access is required to take photos.";
//       } catch (error) {
//         console.error('Error requesting camera permission:', error);
//         return false;
//       }
//     } else {
//       try {
//         const result = await request(PERMISSIONS.IOS.CAMERA);
//         if (result === RESULTS.GRANTED) {
//           return true;
//         }
//         return "Camera access is required to take photos.";
//       } catch (error) {
//         console.error('Error requesting camera permission:', error);
//         return false;
//       }
//     }
//   },

//   requestLibraryPermission: async () => {
//     if (Platform.OS == "android") {
//       try {
//         const result = await request(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
//         if (result === RESULTS.GRANTED) {
//           return true;
//         }
//         return "Storage access is required to use the library.";
//       } catch (error) {
//         console.error('Error requesting library permission:', error);
//         return false;
//       }
//     } else {
//       try {
//         const result = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
//         console.log("result",result)
//         if (result === RESULTS.GRANTED) {
//           return true;
//         }
//         return "Storage access is required to use the library.";
//       } catch (error) {
//         console.error('Error requesting library permission:', error);
//         return false;
//       }
//     }
//   }
// };

// export default Permissions;
