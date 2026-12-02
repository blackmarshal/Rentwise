import { UserProfile } from '../../types';
import { LOGOUT_USER, USER_DATA } from '../types';

export interface SetUserDataAction {
  type: typeof USER_DATA;
  payload: UserProfile;
}

export interface LogoutUserAction {
  type: typeof LOGOUT_USER;
}

export type UserAction = SetUserDataAction | LogoutUserAction;

/** Dispatches resolved user profile JSON into Redux state on login or session restore. */
export const userData = (user: UserProfile): SetUserDataAction => ({
  type: USER_DATA,
  payload: user,
});

/** Clears authenticated user state from Redux on logout or session expiration. */
export const logoutUser = (): LogoutUserAction => ({
  type: LOGOUT_USER,
});
