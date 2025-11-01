import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type Units = "metric" | "imperial";
export type Provider = "openweathermap";

export interface SettingsState {
  units: Units;
  provider: Provider;
  apiKey: string | null;
  autoRefresh: boolean;
}

const LS_KEY = "weather_settings";

function loadInitial(): SettingsState {
  try {
    const fromLs = localStorage.getItem(LS_KEY);
    if (fromLs) return JSON.parse(fromLs);
  } catch {}
  const envKey = (import.meta as any).env?.VITE_OPENWEATHER_API_KEY ?? null;
  return {
    units: "metric",
    provider: "openweathermap",
    apiKey: envKey,
    autoRefresh: true,
  };
}

const initialState: SettingsState = loadInitial();

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setUnits(state, action: PayloadAction<Units>) {
      state.units = action.payload;
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(state));
      } catch {}
    },
    setApiKey(state, action: PayloadAction<string | null>) {
      state.apiKey = action.payload;
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(state));
      } catch {}
    },
    setProvider(state, action: PayloadAction<Provider>) {
      state.provider = action.payload;
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(state));
      } catch {}
    },
    setAutoRefresh(state, action: PayloadAction<boolean>) {
      state.autoRefresh = action.payload;
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(state));
      } catch {}
    },
  },
});

export const { setUnits, setApiKey, setProvider, setAutoRefresh } =
  settingsSlice.actions;
export default settingsSlice.reducer;
