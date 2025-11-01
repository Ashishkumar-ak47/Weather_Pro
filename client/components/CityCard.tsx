import { Link } from "react-router-dom";
import type { CityRef } from "@/store/favoritesSlice";
import { useAppDispatch, useAppSelector } from "@/store";
import { getIconUrl } from "@/lib/weatherApi";
import { fetchCityWeather } from "@/store/weatherSlice";
import { useEffect, useMemo } from "react";

function formatTime(ts?: number | null) {
  if (!ts) return "";
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function CityCard({ city }: { city: CityRef }) {
  const { apiKey, units, autoRefresh } = useAppSelector((s) => s.settings);
  const data = useAppSelector((s) => s.weather.byCityId[city.id]);
  const status = useAppSelector((s) => s.weather.statusByCity[city.id]);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!apiKey) return;
    // serve cached if present, then refetch if stale (handled by condition)
    dispatch(fetchCityWeather({ city }));
    if (!autoRefresh) return;
    const iv = setInterval(
      () => dispatch(fetchCityWeather({ city, force: true })),
      60_000,
    );
    return () => clearInterval(iv);
  }, [apiKey, city.id, city.lat, city.lon, units, autoRefresh, dispatch]);

  const loading = status?.loading && !data;

  return (
    <Link
      to={`/city/${encodeURIComponent(city.id)}`}
      className="group block rounded-xl border bg-gradient-to-br from-sky-50 to-blue-100 dark:from-slate-800 dark:to-slate-900 p-4 hover:shadow-xl transition-transform duration-300 hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold text-lg">{city.name}</div>
          <div className="text-xs text-slate-500">{city.country}</div>
        </div>
        {data?.current && (
          <div className="flex items-center gap-2">
            <img
              alt="icon"
              src={getIconUrl(data.current.icon)}
              className="h-10 w-10"
            />
            <div className="text-2xl font-bold transition-colors">
              {Math.round(data.current.temp)}°{units === "metric" ? "C" : "F"}
            </div>
          </div>
        )}
      </div>
      {loading && (
        <div className="mt-3 h-2 w-full bg-slate-200/60 dark:bg-slate-700 rounded overflow-hidden animate-pulse" />
      )}
      {data?.hourly?.length ? (
        <div className="mt-3 h-2 w-full bg-slate-200/60 dark:bg-slate-700 rounded overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-indigo-600 transition-all duration-700"
            style={{
              width: `${Math.min(100, (data.hourly[0].temp / 40) * 100)}%`,
            }}
          />
        </div>
      ) : !loading ? (
        <div className="mt-3 text-sm text-slate-500">
          {apiKey ? "Loading..." : "Set API key to load data"}
        </div>
      ) : null}
      {data?.current && (
        <div className="mt-3 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
          <div>
            Humidity:{" "}
            <span className="font-medium">{data.current.humidity}%</span>
          </div>
          <div>
            Wind:{" "}
            <span className="font-medium">
              {Math.round(data.current.wind_speed)}{" "}
              {units === "metric" ? "m/s" : "mph"}
            </span>
          </div>
          <div className="ml-auto">
            Updated:{" "}
            <span className="font-medium">{formatTime(data.updatedAt)}</span>
          </div>
        </div>
      )}
    </Link>
  );
}
