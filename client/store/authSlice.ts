import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface GoogleUser {
  sub: string; // user id
  name?: string;
  email?: string;
  picture?: string;
}

export interface AuthState {
  googleClientId: string | null;
  user: GoogleUser | null;
}

const LS_KEY = "weather_auth";

function loadInitial(): AuthState {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const fromEnv = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID ?? null;
  return { googleClientId: fromEnv ?? null, user: null };
}

const initialState: AuthState = loadInitial();

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setGoogleClientId(state, action: PayloadAction<string | null>) {
      state.googleClientId = action.payload;
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(state));
      } catch {}
    },
    setUser(state, action: PayloadAction<GoogleUser | null>) {
      state.user = action.payload;
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(state));
      } catch {}
    },
    signOut(state) {
      state.user = null;
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(state));
      } catch {}
    },
  },
});

export const { setGoogleClientId, setUser, signOut } = authSlice.actions;
export default authSlice.reducer;
