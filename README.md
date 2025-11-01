# Weather Analytics Dashboard

A modern, interactive, and responsive weather analytics app built on React, TypeScript, Vite, Tailwind CSS, Redux Toolkit, and Recharts. It provides live conditions, forecasts, historical-style trends derived from forecast windows, and engaging visualizations.

LIVE LINK-https://weatherproplus.netlify.app/

API KEY-577fb664142b54219dace89fd726c204

## Features

- Dashboard of favorite cities with live summary cards (auto-refresh every 60s)
- Detail view per city with:
  - Hourly temperature trend (next 24h)
  - 5–7 day min/max trend
  - Precipitation probability and wind insights
  - Current stats: feels-like, humidity, pressure, wind, clouds, visibility
- Search with API-based autocomplete (OpenWeather Geocoding)
- Favorites management with persistence (localStorage)
- Unit switching (°C/°F)
- Caching layer to reduce API calls (TTL 60s)
- Accessible, keyboard-friendly UI with smooth animations

## Tech Stack

- React 18 + Vite + TypeScript
- Tailwind CSS 3
- Redux Toolkit + react-redux
- Recharts for charts
- Express server (integrated, no server endpoints required for core features)

## Getting Started

1. Install dependencies:

   pnpm install

2. Provide an OpenWeatherMap API key in one of the following ways:

   - Preferred: Set an environment variable at build time: VITE_OPENWEATHER_API_KEY=<your_key>
   - Or: Click the "API Key" button in the app header and paste your key (stored in your browser)

3. Run the app locally:

   pnpm dev

4. Open the app and use the search bar to add cities. Clicking a card opens detailed analytics.

## Notes on Data Sources

- Current and forecast data are fetched from OpenWeatherMap (2.5 API) for broad compatibility.
- Hourly trends are derived from the 5-day/3-hour forecast endpoint (first 24 hours).
- Daily trends (5–7 days) are computed by grouping forecast entries into day buckets and taking min/max.

## Configuration

- Cache TTL (default 60s) is configurable in the Redux weather slice.
- Units can be toggled in the header (persists across sessions).

## Bonus Ideas (Optional)

- Google Sign-In using your provider of choice (e.g., Firebase, GIS); you will need client credentials.
- Server-side proxy with API key protection.
- Extended historical charts (requires a data source that provides history).

## Scripts

- pnpm dev: Start dev server
- pnpm build: Build client and server bundles
- pnpm start: Run production server
- pnpm test: Run tests
- pnpm typecheck: TypeScript validation

## Security

- When supplied via the header modal, the API key is stored locally in the browser.
- Prefer environment variables for deployments.

## License

MIT
