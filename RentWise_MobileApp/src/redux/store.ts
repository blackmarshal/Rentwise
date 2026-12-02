import { applyMiddleware, combineReducers, legacy_createStore as createStore } from 'redux';
import { thunk } from 'redux-thunk';
import userReducer from './reducers/userReducer';

const rootReducer = combineReducers({
  userData: userReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const store = createStore(rootReducer, undefined, applyMiddleware(thunk) as any);

export type AppDispatch = typeof store.dispatch;
