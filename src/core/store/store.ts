import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import { capacitorStorage } from '@/services/storage/CapacitorStorageService';
import authReducer from '@/features/auth/slice/authSlice';
import offlineReducer from '@/features/offline/slice/offlineSlice';
import routeReducer from '@/features/route/slice/routeSlice';

export const rootReducer = combineReducers({
  auth: authReducer,
  offline: offlineReducer,
  route: routeReducer,
});

const persistConfig = {
  key: 'root',
  storage: capacitorStorage,
  whitelist: ['auth'], // Add slices to persist here
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;