import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store";
import { setApiKey, setUnits } from "@/store/settingsSlice";
import SearchAutocomplete from "@/components/SearchAutocomplete";
import { addFavorite } from "@/store/favoritesSlice";

import { setAutoRefresh } from "@/store/settingsSlice";
import { setTtl } from "@/store/weatherSlice";
import { setGoogleClientId, setUser, signOut } from "@/store/authSlice";
import { loadGsi, parseJwt } from "@/lib/google";

export default function Header() {
  const { units, apiKey, autoRefresh } = useAppSelector((s) => s.settings);
  const { googleClientId, user } = useAppSelector((s) => s.auth);
  const favorites = useAppSelector((s) => s.favorites.cities);
  const dispatch = useAppDispatch();
  const [showKey, setShowKey] = useState(false);
  const [keyInput, setKeyInput] = useState(apiKey ?? "");
  const [showSettings, setShowSettings] = useState(false);
  const [showGoogle, setShowGoogle] = useState(false);
  const [clientIdInput, setClientIdInput] = useState(googleClientId ?? "");
  const [ttlInput, setTtlInput] = useState("60000");
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-white/70 dark:bg-black/30 border-b border-border">
      <div className="container mx-auto flex items-center justify-between py-3 gap-3">
        <Link to="/" className="flex items-center gap-2 font-semibold text-xl">
          <span className="inline-block h-6 w-6 rounded bg-gradient-to-br from-sky-500 to-indigo-600" />
          Weather Analytics
        </Link>
        <div className="flex-1 max-w-xl">
          <SearchAutocomplete
            onSelect={(city) => {
              dispatch(
                addFavorite({
                  id: city.id,
                  name: city.name,
                  country: city.country,
                  lat: city.lat,
                  lon: city.lon,
                }),
              );
              navigate(`/city/${encodeURIComponent(city.id)}`);
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              dispatch(setUnits(units === "metric" ? "imperial" : "metric"))
            }
            className="px-3 py-1.5 rounded-md bg-slate-900 text-white dark:bg-slate-200 dark:text-slate-900 text-sm hover:opacity-90 transition"
            aria-label="Toggle units"
          >
            {units === "metric" ? "°C" : "°F"}
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="px-3 py-1.5 rounded-md border text-sm hover:bg-slate-50 dark:hover:bg-white/10 transition"
          >
            Settings
          </button>
          <button
            onClick={() => setShowKey(true)}
            className="px-3 py-1.5 rounded-md border text-sm hover:bg-slate-50 dark:hover:bg-white/10 transition"
          >
            API Key
          </button>
          {!user ? (
            <button
              onClick={() => setShowGoogle(true)}
              className="px-3 py-1.5 rounded-md bg-indigo-600 text-white text-sm"
            >
              Sign in
            </button>
          ) : (
            <button
              onClick={() => dispatch(signOut())}
              className="px-3 py-1.5 rounded-md border text-sm"
            >
              Sign out
            </button>
          )}
          {user && (
            <div className="flex items-center gap-2 text-sm">
              {user.picture && (
                <img
                  src={user.picture}
                  alt="avatar"
                  className="h-6 w-6 rounded-full"
                />
              )}
              <span className="hidden sm:block">{user.name}</span>
            </div>
          )}
        </div>
      </div>

      {favorites.length > 0 && (
        <div className="container mx-auto pb-2">
          <div className="flex gap-3 flex-wrap text-sm">
            {favorites.slice(0, 6).map((c) => (
              <Link
                key={c.id}
                to={`/city/${encodeURIComponent(c.id)}`}
                className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {showKey && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal
        >
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl w-full max-w-md p-4">
            <h2 className="text-lg font-semibold mb-2">
              Set OpenWeatherMap API Key
            </h2>
            <p className="text-sm text-slate-500 mb-3">
              Your key is stored locally in your browser. You can also set
              VITE_OPENWEATHER_API_KEY at build time.
            </p>
            <input
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="e.g. abc123..."
              className="w-full px-3 py-2 rounded border bg-transparent"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setShowKey(false)}
                className="px-3 py-1.5 rounded border"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  dispatch(setApiKey(keyInput.trim() || null));
                  setShowKey(false);
                }}
                className="px-3 py-1.5 rounded bg-indigo-600 text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {showSettings && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal
        >
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl w-full max-w-md p-4">
            <h2 className="text-lg font-semibold mb-2">Settings</h2>
            <div className="space-y-3">
              <label className="flex items-center justify-between gap-3">
                <span className="text-sm">Auto refresh every 60s</span>
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => dispatch(setAutoRefresh(e.target.checked))}
                />
              </label>
              <label className="block text-sm">
                <span>Cache TTL (ms)</span>
                <input
                  value={ttlInput}
                  onChange={(e) => setTtlInput(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded border bg-transparent"
                />
              </label>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setShowSettings(false)}
                className="px-3 py-1.5 rounded border"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const v = parseInt(ttlInput || "60000", 10);
                  if (!Number.isNaN(v)) dispatch(setTtl(v));
                  setShowSettings(false);
                }}
                className="px-3 py-1.5 rounded bg-indigo-600 text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {showGoogle && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal
        >
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl w-full max-w-md p-4">
            <h2 className="text-lg font-semibold mb-2">Google Sign-In</h2>
            <p className="text-sm text-slate-500 mb-3">
              Provide your Google OAuth Client ID. It can also be set via
              VITE_GOOGLE_CLIENT_ID at build time.
            </p>
            <input
              value={clientIdInput}
              onChange={(e) => setClientIdInput(e.target.value)}
              placeholder="Google Client ID"
              className="w-full px-3 py-2 rounded border bg-transparent"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setShowGoogle(false)}
                className="px-3 py-1.5 rounded border"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  dispatch(setGoogleClientId(clientIdInput.trim() || null));
                  try {
                    const google = await loadGsi();
                    google.accounts.id.initialize({
                      client_id: clientIdInput.trim(),
                      callback: (resp: any) => {
                        const profile = parseJwt(resp.credential);
                        if (profile)
                          dispatch(
                            setUser({
                              sub: profile.sub,
                              name: profile.name,
                              email: profile.email,
                              picture: profile.picture,
                            }),
                          );
                        setShowGoogle(false);
                      },
                    });
                    google.accounts.id.prompt();
                  } catch {}
                }}
                className="px-3 py-1.5 rounded bg-indigo-600 text-white"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
