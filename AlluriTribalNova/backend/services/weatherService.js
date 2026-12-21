import AppError from "../utils/appError.js";

const cacheDurationMs = 10 * 60 * 1000;
const weatherCache = new Map();
const pendingRequests = new Map();

export async function getCurrentWeather(latitude, longitude) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  const cacheKey = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const pendingRequest = pendingRequests.get(cacheKey);
  if (pendingRequest) return pendingRequest;

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(latitude));
  url.searchParams.set("longitude", String(longitude));
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,is_day,precipitation,weather_code,wind_speed_10m",
  );
  url.searchParams.set("timezone", "auto");

  const request = (async () => {
    let response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    } catch {
      throw new AppError("Open-Meteo weather service is unavailable", 502);
    }

    if (!response.ok) {
      throw new AppError("Open-Meteo weather service returned an error", 502);
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new AppError("Open-Meteo returned invalid weather data", 502);
    }

    const current = payload.current;
    if (
      !current ||
      typeof current.temperature_2m !== "number" ||
      typeof current.weather_code !== "number"
    ) {
      throw new AppError("Open-Meteo returned incomplete weather data", 502);
    }

    const value = {
      temperatureCelsius: current.temperature_2m,
      relativeHumidity: current.relative_humidity_2m ?? null,
      precipitationMillimeters: current.precipitation ?? null,
      windSpeedKmh: current.wind_speed_10m ?? null,
      weatherCode: current.weather_code,
      isDay: current.is_day === 1,
      observedAt: current.time || null,
      sourceUrl: "https://open-meteo.com/",
    };

    weatherCache.set(cacheKey, { value, expiresAt: Date.now() + cacheDurationMs });
    return value;
  })();

  pendingRequests.set(cacheKey, request);
  try {
    return await request;
  } finally {
    pendingRequests.delete(cacheKey);
  }
}

const forecastCache = new Map();
const pendingForecasts = new Map();

function numberOrNull(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

// Current conditions plus a 7-day daily forecast (rain, temperature, wind) for farm planning.
export async function getFarmForecast(latitude, longitude) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  const cacheKey = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
  const cached = forecastCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const pending = pendingForecasts.get(cacheKey);
  if (pending) return pending;

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", latitude.toFixed(4));
  url.searchParams.set("longitude", longitude.toFixed(4));
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
  );
  url.searchParams.set(
    "daily",
    "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max",
  );
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set("timezone", "Asia/Kolkata");

  const request = (async () => {
    let response;
    try {
      response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    } catch {
      throw new AppError("Open-Meteo weather service is unavailable", 502);
    }
    if (!response.ok) throw new AppError("Open-Meteo weather service returned an error", 502);

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new AppError("Open-Meteo returned invalid weather data", 502);
    }

    const { current, daily } = payload;
    if (!current || typeof current.temperature_2m !== "number" || !Array.isArray(daily?.time)) {
      throw new AppError("Open-Meteo returned incomplete weather data", 502);
    }

    const value = {
      current: {
        temperatureCelsius: current.temperature_2m,
        relativeHumidity: numberOrNull(current.relative_humidity_2m),
        precipitationMillimeters: numberOrNull(current.precipitation),
        windSpeedKmh: numberOrNull(current.wind_speed_10m),
        weatherCode: numberOrNull(current.weather_code),
        observedAt: current.time || null,
      },
      daily: daily.time.map((date, index) => ({
        date,
        weatherCode: numberOrNull(daily.weather_code?.[index]),
        maxCelsius: numberOrNull(daily.temperature_2m_max?.[index]),
        minCelsius: numberOrNull(daily.temperature_2m_min?.[index]),
        rainMillimeters: numberOrNull(daily.precipitation_sum?.[index]),
        rainChancePercent: numberOrNull(daily.precipitation_probability_max?.[index]),
        maxWindKmh: numberOrNull(daily.wind_speed_10m_max?.[index]),
      })),
      sourceUrl: "https://open-meteo.com/",
    };

    forecastCache.set(cacheKey, { value, expiresAt: Date.now() + cacheDurationMs });
    return value;
  })();

  pendingForecasts.set(cacheKey, request);
  try {
    return await request;
  } finally {
    pendingForecasts.delete(cacheKey);
  }
}
