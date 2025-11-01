import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import type { CityRef } from "@/store/favoritesSlice";
import { getWeatherCached } from "@/lib/weatherApi";

export interface CurrentWeather {
  temp: number;
  feels_like: number;
  humidity: number;
  pressure: number;
  wind_speed: number;
  wind_deg: number;
  clouds: number;
  visibility?: number;
  dew_point?: number | null;
  uvi?: number | null;
  icon: string; // OWM icon code
  description: string;
}

export interface HourlyPoint {
  dt: number; // unix
  temp: number;
  pop?: number; // precipitation probability 0..1
  wind_speed?: number;
}

export interface DailyPoint {
  dt: number;
  min: number;
  max: number;
  pop?: number;
}

export interface CityWeather {
  current: CurrentWeather | null;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  updatedAt: number | null; // ms
}

export interface CityStatus {
  loading: boolean;
  error?: string;
}
export interface WeatherState {
  byCityId: Record<string, CityWeather>;
  statusByCity: Record<string, CityStatus>;
  ttlMs: number; // cache TTL
}

export const fetchCityWeather = createAsyncThunk(
  "weather/fetchCity",
  async ({ city, force }: { city: CityRef; force?: boolean }, { getState }) => {
    const state = getState() as any;
    const { apiKey, units } = state.settings as {
      apiKey: string | null;
      units: "metric" | "imperial";
    };
    if (!apiKey) throw new Error("Missing API key");
    // getWeatherCached respects TTL by default
    const data = await getWeatherCached(city, apiKey, units);
    return { cityId: city.id, data };
  },
  {
    condition: (arg, { getState }) => {
      const state = getState() as any;
      const ws = state.weather as WeatherState;
      const existing = ws.byCityId[arg.city.id];
      if (arg.force) return true;
      if (!existing?.updatedAt) return true;
      return Date.now() - existing.updatedAt > ws.ttlMs;
    },
  },
);

const initialState: WeatherState = {
  byCityId: {},
  statusByCity: {},
  ttlMs: 60_000,
};

const weatherSlice = createSlice({
  name: "weather",
  initialState,
  reducers: {
    setCityWeather(
      state,
      action: PayloadAction<{ cityId: string; data: CityWeather }>,
    ) {
      const { cityId, data } = action.payload;
      state.byCityId[cityId] = data;
    },
    touchCity(state, action: PayloadAction<string>) {
      const id = action.payload;
      const existing = state.byCityId[id];
      if (existing) existing.updatedAt = Date.now();
    },
    setTtl(state, action: PayloadAction<number>) {
      state.ttlMs = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCityWeather.pending, (state, action) => {
        const id = action.meta.arg.city.id;
        state.statusByCity[id] = { loading: true };
      })
      .addCase(fetchCityWeather.fulfilled, (state, action) => {
        const { cityId, data } = action.payload as {
          cityId: string;
          data: CityWeather;
        };
        state.byCityId[cityId] = data;
        state.statusByCity[cityId] = { loading: false };
      })
      .addCase(fetchCityWeather.rejected, (state, action) => {
        const id = (action.meta as any)?.arg?.city?.id as string | undefined;
        if (id)
          state.statusByCity[id] = {
            loading: false,
            error: action.error.message,
          };
      });
  },
});

export const { setCityWeather, touchCity, setTtl } = weatherSlice.actions;
export default weatherSlice.reducer;
