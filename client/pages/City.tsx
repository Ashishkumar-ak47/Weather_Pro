import { useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/store";
import { setCityWeather } from "@/store/weatherSlice";
import { getIconUrl, getWeatherCached } from "@/lib/weatherApi";
import type { CityRef } from "@/store/favoritesSlice";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Legend,
  Brush,
} from "recharts";

export default function CityPage() {
  const params = useParams<{ id: string }>();
  const city = useAppSelector((s) =>
    s.favorites.cities.find((c) => c.id === params.id),
  ) as CityRef | undefined;
  const data = useAppSelector((s) =>
    params.id ? s.weather.byCityId[params.id] : undefined,
  );
  const { apiKey, units } = useAppSelector((s) => s.settings);
  const status = useAppSelector((s) =>
    params.id ? s.weather.statusByCity[params.id] : undefined,
  );
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!city || !apiKey) return;
    let mounted = true;
    const load = async () => {
      try {
        const res = await getWeatherCached(city, apiKey, units);
        if (mounted) dispatch(setCityWeather({ cityId: city.id, data: res }));
      } catch {}
    };
    load();
    const iv = setInterval(load, 60_000);
    return () => {
      mounted = false;
      clearInterval(iv);
    };
  }, [city?.id, apiKey, units, dispatch]);

  const hourlyData = useMemo(
    () =>
      (data?.hourly ?? []).map((h) => ({
        time: new Date(h.dt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        temp: h.temp,
        pop: Math.round((h.pop ?? 0) * 100),
        wind: h.wind_speed ?? 0,
      })),
    [data?.hourly],
  );

  const dailyData = useMemo(
    () =>
      (data?.daily ?? []).map((d) => ({
        day: new Date(d.dt).toLocaleDateString([], { weekday: "short" }),
        min: d.min,
        max: d.max,
        pop: Math.round((d.pop ?? 0) * 100),
      })),
    [data?.daily],
  );

  if (!city) {
    return (
      <div className="container mx-auto py-10">
        <div className="text-slate-500">
          City not found. Go back to{" "}
          <Link className="underline" to="/">
            dashboard
          </Link>
          .
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{city.name}</h1>
          <div className="text-sm text-slate-500">{city.country}</div>
        </div>
        {data?.current && (
          <div className="flex items-center gap-3">
            <div className="text-xs text-slate-500">
              Updated:{" "}
              {data.updatedAt
                ? new Date(data.updatedAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "--:--"}
            </div>
            <img
              alt="icon"
              src={getIconUrl(data.current.icon)}
              className="h-12 w-12"
            />
            <div className="text-3xl font-bold">
              {Math.round(data.current.temp)}°{units === "metric" ? "C" : "F"}
            </div>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2 rounded-xl border p-4 bg-white/60 dark:bg-slate-900/50 backdrop-blur">
          <h2 className="font-semibold mb-2">Next 24 hours</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={hourlyData}
                margin={{ left: 0, right: 8, top: 10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="temp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.2} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="time" />
                <YAxis hide domain={["dataMin - 5", "dataMax + 5"]} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  name="Temp"
                  dataKey="temp"
                  stroke="#2563eb"
                  fill="url(#temp)"
                />
                <Brush travellerWidth={8} height={20} stroke="#64748b" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-xl border p-4 bg-white/60 dark:bg-slate-900/50 backdrop-blur">
          <h2 className="font-semibold mb-2">Current details</h2>
          {data?.current ? (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Stat
                label="Feels like"
                value={`${Math.round(data.current.feels_like)}°`}
              />
              <Stat label="Humidity" value={`${data.current.humidity}%`} />
              <Stat label="Pressure" value={`${data.current.pressure} hPa`} />
              <Stat
                label="Wind"
                value={`${Math.round(data.current.wind_speed)} ${units === "metric" ? "m/s" : "mph"}`}
              />
              <Stat label="Clouds" value={`${data.current.clouds}%`} />
              {typeof data.current.visibility === "number" && (
                <Stat
                  label="Visibility"
                  value={`${Math.round(data.current.visibility / 1000)} km`}
                />
              )}
            </div>
          ) : (
            <div className="text-slate-500 text-sm">Loading...</div>
          )}
        </div>

        <div className="rounded-xl border p-4 bg-white/60 dark:bg-slate-900/50 backdrop-blur md:col-span-2">
          <h2 className="font-semibold mb-2">5–7 day outlook</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="day" />
                <YAxis hide />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  name="Min"
                  dataKey="min"
                  stroke="#60a5fa"
                />
                <Line
                  type="monotone"
                  name="Max"
                  dataKey="max"
                  stroke="#7c3aed"
                />
                <Brush travellerWidth={8} height={20} stroke="#64748b" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border p-4 bg-white/60 dark:bg-slate-900/50 backdrop-blur">
          <h2 className="font-semibold mb-2">Precipitation probability</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyData}>
                <XAxis dataKey="time" hide />
                <YAxis hide domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar name="PoP %" dataKey="pop" fill="#22d3ee" />
                <Brush travellerWidth={8} height={20} stroke="#64748b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-xl border p-4 bg-white/60 dark:bg-slate-900/50 backdrop-blur md:col-span-1">
          <h2 className="font-semibold mb-2">Wind speed (hourly)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hourlyData}>
                <XAxis dataKey="time" hide />
                <YAxis hide />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  name="Wind"
                  dataKey="wind"
                  stroke="#06b6d4"
                />
                <Brush travellerWidth={8} height={20} stroke="#64748b" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border p-3 bg-slate-50 dark:bg-slate-800/50">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-semibold">{value}</div>
    </div>
  );
}
