import { UserProfile } from '../../types';
import { UserAction } from '../actions/userActions';
import { LOGOUT_USER, USER_DATA } from '../types';

export interface UserState {
  user: UserProfile | null;
  isUserLoggedIn: boolean;
}

const initialState: UserState = {
  user: null,
  isUserLoggedIn: false,
};

const userReducer = (state: UserState = initialState, action: UserAction): UserState => {
  switch (action.type) {
    case USER_DATA:
      return {
        ...state,
        user: action.payload,
        isUserLoggedIn: Boolean(action.payload),
      };
    case LOGOUT_USER:
      return {
        ...state,
        user: null,
        isUserLoggedIn: false,
      };
    default:
      return state;
  }
};

export default userReducer;
