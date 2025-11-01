import { useAppSelector } from "@/store";
import CityCard from "@/components/CityCard";
import { Link } from "react-router-dom";

export default function Index() {
  const favorites = useAppSelector((s) => s.favorites.cities);
  const { apiKey } = useAppSelector((s) => s.settings);

  return (
    <main className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-sky-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
      <div className="container mx-auto py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold tracking-tight">Weather Analytics Dashboard</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Monitor live conditions, explore forecasts, and analyze trends. Use the search bar above to add cities.</p>
        </div>

        {!apiKey && (
          <div className="mb-6 p-4 rounded-xl border bg-yellow-50 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
            Set your OpenWeatherMap API key using the "API Key" button in the header to start fetching live data.
          </div>
        )}

        {favorites.length === 0 ? (
          <div className="text-slate-500">No favorite cities yet. Search for a city and it will be added here.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((c) => (
              <CityCard key={c.id} city={c} />
            ))}
          </div>
        )}

        <div className="mt-10 text-sm text-slate-500">
          Tip: Click a card for detailed hourly and daily analytics. Favorites persist between sessions.
        </div>
      </div>
    </main>
  );
}
