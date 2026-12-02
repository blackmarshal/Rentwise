import { CommonActions, createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef<any>();

const AUTH_ENTRY_ROUTES = new Set(['splash', 'login', 'register', 'otpVerify']);

/**
 * Resets the root navigation stack to the target route when the navigator is ready.
 */
export const resetRootNavigation = (routeName: string, params?: Record<string, any>) => {
  if (!navigationRef.isReady()) return;
  navigationRef.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [{ name: routeName, ...(params ? { params } : {}) }],
    })
  );
};

/**
 * Redirects to the login screen unless the user is already on an auth entry screen.
 */
export const resetToLoginIfAuthenticatedRoute = () => {
  if (!navigationRef.isReady()) return;
  const currentRoute = navigationRef.getCurrentRoute()?.name;
  if (currentRoute && AUTH_ENTRY_ROUTES.has(currentRoute)) {
    return;
  }
  resetRootNavigation('login');
};
