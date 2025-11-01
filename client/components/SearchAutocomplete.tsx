import { useEffect, useMemo, useRef, useState } from "react";
import { searchCities, type GeocodeResult } from "@/lib/weatherApi";
import { useAppSelector } from "@/store";

export default function SearchAutocomplete({
  onSelect,
}: {
  onSelect: (city: GeocodeResult) => void;
}) {
  const { apiKey } = useAppSelector((s) => s.settings);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setError(null);
    if (!q.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    if (!apiKey) {
      setOpen(false);
      setError("Set API Key to search");
      return;
    }
    setLoading(true);
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await searchCities(q.trim(), apiKey);
        const unique = res.filter(
          (r, i, arr) =>
            i ===
            arr.findIndex(
              (a) =>
                a.id === r.id &&
                a.name === r.name &&
                a.state === r.state &&
                a.country === r.country,
            ),
        );
        setResults(unique);
        setOpen(true);
      } catch (e: any) {
        setResults([]);
        setOpen(false);
        const msg = String(e?.message || e);
        if (
          msg.includes("401") ||
          msg.toLowerCase().includes("invalid api key")
        ) {
          setError("Invalid OpenWeather API key. Click 'API Key' to update.");
        } else {
          setError("Search failed. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      abortRef.current?.abort();
    };
  }, [q, apiKey]);

  return (
    <div className="relative">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={apiKey ? "Search city..." : "Set API key to search"}
        className="w-full px-3 py-2 rounded-md border bg-white/70 backdrop-blur dark:bg-slate-900/50"
        onFocus={() => results.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {error && (
        <div className="absolute mt-1 text-xs text-red-600">{error}</div>
      )}
      {open && (
        <div className="absolute z-50 mt-1 w-full bg-white dark:bg-slate-900 border rounded-md shadow-md max-h-72 overflow-auto">
          {loading && (
            <div className="px-3 py-2 text-sm text-slate-500">Searching...</div>
          )}
          {!loading && results.length === 0 && (
            <div className="px-3 py-2 text-sm text-slate-500">No results</div>
          )}
          {results.map((r, idx) => {
            const key = `${r.id}-${r.name}-${r.state ?? ""}-${r.country ?? ""}-${idx}`;
            return (
              <button
                key={key}
                className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onSelect(r);
                  setQ("");
                  setOpen(false);
                }}
              >
                {r.name}
                {r.state ? `, ${r.state}` : ""}
                {r.country ? `, ${r.country}` : ""}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
