import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CityRef {
  id: string; // provider city id or lat,lon key
  name: string;
  country?: string;
  lat: number;
  lon: number;
}

interface FavoritesState {
  cities: CityRef[];
}

const LS_KEY = "weather_favorites";

function loadInitial(): FavoritesState {
  try {
    const fromLs = localStorage.getItem(LS_KEY);
    if (fromLs) return JSON.parse(fromLs);
  } catch {}
  return { cities: [] };
}

const initialState: FavoritesState = loadInitial();

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    addFavorite(state, action: PayloadAction<CityRef>) {
      if (!state.cities.find((c) => c.id === action.payload.id)) {
        state.cities.push(action.payload);
        try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch {}
      }
    },
    removeFavorite(state, action: PayloadAction<string>) {
      state.cities = state.cities.filter((c) => c.id !== action.payload);
      try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch {}
    },
    setFavorites(state, action: PayloadAction<CityRef[]>) {
      state.cities = action.payload;
      try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch {}
    },
  },
});

export const { addFavorite, removeFavorite, setFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer;
