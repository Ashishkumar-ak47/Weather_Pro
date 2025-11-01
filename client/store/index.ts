import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux";
import settingsReducer from "./settingsSlice";
import favoritesReducer from "./favoritesSlice";
import weatherReducer from "./weatherSlice";
import authReducer from "./authSlice";

export const store = configureStore({
  reducer: {
    settings: settingsReducer,
    favorites: favoritesReducer,
    weather: weatherReducer,
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
