/**
 * WMO weather-code → human label + emoji, shared by the weather API route and
 * the client card. Open-Meteo (no API key) returns these codes.
 */
export interface WeatherCurrent {
  tempC: number;
  code: number;
  label: string;
  emoji: string;
  precip: number;
}

export interface WeatherDay {
  date: string;
  max: number;
  min: number;
  code: number;
  label: string;
  emoji: string;
  rainProb: number;
}

export interface WeatherPayload {
  current: WeatherCurrent;
  daily: WeatherDay[];
  /** True if rain is likely in the next ~24–48h — nudges the Rain disruption. */
  rainSoon: boolean;
}

const CODE_MAP: Record<number, { label: string; emoji: string }> = {
  0: { label: "Clear", emoji: "☀️" },
  1: { label: "Mostly clear", emoji: "🌤️" },
  2: { label: "Partly cloudy", emoji: "⛅" },
  3: { label: "Overcast", emoji: "☁️" },
  45: { label: "Fog", emoji: "🌫️" },
  48: { label: "Rime fog", emoji: "🌫️" },
  51: { label: "Light drizzle", emoji: "🌦️" },
  53: { label: "Drizzle", emoji: "🌦️" },
  55: { label: "Heavy drizzle", emoji: "🌧️" },
  61: { label: "Light rain", emoji: "🌦️" },
  63: { label: "Rain", emoji: "🌧️" },
  65: { label: "Heavy rain", emoji: "🌧️" },
  71: { label: "Light snow", emoji: "🌨️" },
  73: { label: "Snow", emoji: "❄️" },
  75: { label: "Heavy snow", emoji: "❄️" },
  80: { label: "Showers", emoji: "🌦️" },
  81: { label: "Showers", emoji: "🌧️" },
  82: { label: "Violent showers", emoji: "⛈️" },
  95: { label: "Thunderstorm", emoji: "⛈️" },
  96: { label: "Storm w/ hail", emoji: "⛈️" },
  99: { label: "Storm w/ hail", emoji: "⛈️" },
};

export function describeWeather(code: number): { label: string; emoji: string } {
  return CODE_MAP[code] ?? { label: "—", emoji: "🌡️" };
}

/** Codes ≥ 51 are some form of precipitation. */
export function isWetCode(code: number): boolean {
  return code >= 51;
}
