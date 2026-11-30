import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Global variables to manage token refresh
let isRefreshing = false;
let refreshSubscribers: any[] = [];

// Function to add a subscriber to the queue
function addSubscriber(callback:any) {
  refreshSubscribers.push(callback);
}

// Main function to call the API
export async function postAPIConnection(props:any) {
  return new Promise(async (resolve, reject) => {
    try {
      const access_token = await AsyncStorage.getItem('access_token');
      const baseApi = props.baseApi;
      const headers = access_token
        ? { headers: { "Authorization": `Bearer ${access_token}` } }
        : { headers: { "Content-Type": "application/json" } };

      // API request
      await axios.post(baseApi + props.api, props.inputBody, headers)
        .then((response) => {
          const responseData = response.data;
          if (responseData.code == 1) {
            resolve(responseData);
          } else if (responseData.isTokenExpired == 1 || responseData.message === "Token Not Valid!") {
            // Handle token expiration
            handleTokenRefresh({ resolve, reject, props });
          } else {
            reject(responseData);
          }
        })
        .catch((error) => {
          reject(error.response ? error.response.data : error);
        });
    } catch (error) {
      reject(error);
    }
  });
}

// Function to handle token refresh logic
const handleTokenRefresh = async ({ resolve, reject, props }:{ resolve:any, reject:any, props:any }) => {
  try {
    if (!isRefreshing) {
      isRefreshing = true;
      console.log("Refreshing token...");
    } else {
      // If token refresh is already in progress, add to the subscriber queue
      addSubscriber((newToken: any) => {
        retryOriginalRequest(props, resolve, reject, newToken);
      });
    }
  } catch (error) {
    reject(error);
  }
};

// Function to retry the original API request with the new token
const retryOriginalRequest = async (props:any, resolve:any, reject:any, newToken:any) => {
  const baseApi = props.baseApi;
  const headers = { headers: { "Authorization": `Bearer ${newToken}` } };

  try {
    const response = await axios.post(baseApi + props.api, props.inputBody, headers);
    resolve(response.data);
  } catch (error : any) {
    reject(error.response ? error.response.data : error);
  }
};

export async function getAPIConnection(props:any) {

  return new Promise(async (resolve, reject) => {
    try {
      var baseApi = props.baseApi
      console.log("looo", baseApi+props.api);
      
      var headers = props.token ? { headers: { "Authorization": `Bearer ${props.token}` } } : {}
      const response = await axios.get(baseApi + props.api, headers);
      const responseData = response.data
      if (responseData.code == 1) {
        resolve(responseData)
      } else {
        reject(responseData)
      }
    } catch (error) {
      reject(error)
    }
  })

}