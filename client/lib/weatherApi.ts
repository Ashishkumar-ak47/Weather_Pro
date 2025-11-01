import type { CityRef } from "@/store/favoritesSlice";
import type {
  CityWeather,
  CurrentWeather,
  DailyPoint,
  HourlyPoint,
} from "@/store/weatherSlice";
import { store } from "@/store";

export interface GeocodeResult {
  id: string; // composed id
  name: string;
  country?: string;
  lat: number;
  lon: number;
  state?: string;
}

function iconUrl(icon: string) {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`;
}

export function formatCityId(lat: number, lon: number) {
  return `${lat.toFixed(3)},${lon.toFixed(3)}`;
}

export async function searchCities(
  query: string,
  apiKey: string,
): Promise<GeocodeResult[]> {
  const url = new URL("https://api.openweathermap.org/geo/1.0/direct");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "5");
  url.searchParams.set("appid", apiKey);
  const res = await fetch(url.toString());
  if (!res.ok) {
    let msg = `Geocoding failed (${res.status})`;
    try {
      const body = await res.text();
      msg = `${msg}: ${body}`;
    } catch {}
    throw new Error(msg);
  }
  const data = await res.json();
  return (data as any[]).map((c) => ({
    id: formatCityId(c.lat, c.lon),
    name: c.name,
    country: c.country,
    lat: c.lat,
    lon: c.lon,
    state: c.state,
  }));
}

function computeDewPoint(
  temp: number,
  humidity: number,
  units: "metric" | "imperial",
) {
  // Magnus formula, returns same units as input
  const tC = units === "metric" ? temp : (temp - 32) * (5 / 9);
  const a = 17.27,
    b = 237.7;
  const alpha = (a * tC) / (b + tC) + Math.log(Math.max(1e-6, humidity) / 100);
  const dpC = (b * alpha) / (a - alpha);
  return units === "metric" ? dpC : (dpC * 9) / 5 + 32;
}

export async function fetchWeather(
  city: CityRef,
  apiKey: string,
  units: "metric" | "imperial",
): Promise<CityWeather> {
  // Prefer One Call 3.0 for full dataset (includes UV). Fallback to 2.5 if unavailable.
  try {
    const one = new URL("https://api.openweathermap.org/data/3.0/onecall");
    one.searchParams.set("lat", String(city.lat));
    one.searchParams.set("lon", String(city.lon));
    one.searchParams.set("appid", apiKey);
    one.searchParams.set("units", units);
    one.searchParams.set("exclude", "minutely,alerts");
    const oRes = await fetch(one.toString());
    if (!oRes.ok) throw new Error("onecall failed");
    const o = await oRes.json();

    const current: CurrentWeather = {
      temp: o.current.temp,
      feels_like: o.current.feels_like,
      humidity: o.current.humidity,
      pressure: o.current.pressure,
      wind_speed: o.current.wind_speed ?? 0,
      wind_deg: o.current.wind_deg ?? 0,
      clouds: o.current.clouds ?? 0,
      visibility: o.current.visibility,
      dew_point:
        o.current.dew_point ??
        computeDewPoint(o.current.temp, o.current.humidity, units),
      uvi: typeof o.current.uvi === "number" ? o.current.uvi : null,
      icon: o.current.weather?.[0]?.icon ?? "01d",
      description: o.current.weather?.[0]?.description ?? "",
    };

    const hourly: HourlyPoint[] = (o.hourly as any[]).slice(0, 24).map((h) => ({
      dt: h.dt * 1000,
      temp: h.temp,
      pop: h.pop,
      wind_speed: h.wind_speed,
    }));

    const daily: DailyPoint[] = (o.daily as any[]).slice(0, 7).map((d) => ({
      dt: d.dt * 1000,
      min: d.temp.min,
      max: d.temp.max,
      pop: d.pop,
    }));

    return { current, hourly, daily, updatedAt: Date.now() };
  } catch {
    // Fallback: 2.5 weather + forecast
    const currentUrl = new URL(
      "https://api.openweathermap.org/data/2.5/weather",
    );
    currentUrl.searchParams.set("lat", String(city.lat));
    currentUrl.searchParams.set("lon", String(city.lon));
    currentUrl.searchParams.set("appid", apiKey);
    currentUrl.searchParams.set("units", units);

    const forecastUrl = new URL(
      "https://api.openweathermap.org/data/2.5/forecast",
    );
    forecastUrl.searchParams.set("lat", String(city.lat));
    forecastUrl.searchParams.set("lon", String(city.lon));
    forecastUrl.searchParams.set("appid", apiKey);
    forecastUrl.searchParams.set("units", units);

    const [cRes, fRes] = await Promise.all([
      fetch(currentUrl),
      fetch(forecastUrl),
    ]);
    if (!cRes.ok) throw new Error("Failed current weather");
    if (!fRes.ok) throw new Error("Failed forecast");
    const c = await cRes.json();
    const f = await fRes.json();

    const current: CurrentWeather = {
      temp: c.main.temp,
      feels_like: c.main.feels_like,
      humidity: c.main.humidity,
      pressure: c.main.pressure,
      wind_speed: c.wind?.speed ?? 0,
      wind_deg: c.wind?.deg ?? 0,
      clouds: c.clouds?.all ?? 0,
      visibility: c.visibility,
      dew_point: computeDewPoint(c.main.temp, c.main.humidity, units),
      uvi: null,
      icon: c.weather?.[0]?.icon ?? "01d",
      description: c.weather?.[0]?.description ?? "",
    };

    const hourly: HourlyPoint[] = (f.list as any[]).slice(0, 24).map((p) => ({
      dt: p.dt * 1000,
      temp: p.main.temp,
      pop: p.pop,
      wind_speed: p.wind?.speed,
    }));

    const daily: DailyPoint[] = [];
    for (let i = 0; i < Math.min(f.list.length, 8 * 6); i += 8) {
      const group = f.list.slice(i, i + 8);
      const temps = group.map((g: any) => g.main.temp);
      const popAvg =
        group.reduce((s: number, g: any) => s + (g.pop ?? 0), 0) / group.length;
      daily.push({
        dt: group[0].dt * 1000,
        min: Math.min(...temps),
        max: Math.max(...temps),
        pop: popAvg,
      });
    }

    return { current, hourly, daily, updatedAt: Date.now() };
  }
}

export async function getWeatherCached(
  city: CityRef,
  apiKey: string,
  units: "metric" | "imperial",
) {
  const cityId = city.id;
  const { weather } = store.getState();
  const existing = weather.byCityId[cityId];
  const now = Date.now();
  if (
    existing &&
    existing.updatedAt &&
    now - existing.updatedAt < weather.ttlMs
  ) {
    return existing;
  }
  const data = await fetchWeather(city, apiKey, units);
  return data;
}

export function getIconUrl(iconCode: string) {
  return iconUrl(iconCode);
}
