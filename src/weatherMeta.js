import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
} from 'lucide-react'

// WMO weather codes: https://open-meteo.com/en/docs
const CODES = {
  0: { label: 'Clear sky', day: Sun, night: Moon, glow: ['bg-amber-300', 'bg-orange-200'] },
  1: { label: 'Mainly clear', day: CloudSun, night: CloudMoon, glow: ['bg-amber-200', 'bg-sky-100'] },
  2: { label: 'Partly cloudy', day: CloudSun, night: CloudMoon, glow: ['bg-amber-200', 'bg-sky-100'] },
  3: { label: 'Overcast', day: Cloud, night: Cloud, glow: ['bg-slate-100', 'bg-slate-300'] },
  45: { label: 'Foggy', day: CloudFog, night: CloudFog, glow: ['bg-slate-200', 'bg-slate-300'] },
  48: { label: 'Rime fog', day: CloudFog, night: CloudFog, glow: ['bg-slate-200', 'bg-slate-300'] },
  51: { label: 'Light drizzle', day: CloudDrizzle, night: CloudDrizzle, glow: ['bg-sky-200', 'bg-sky-300'] },
  53: { label: 'Moderate drizzle', day: CloudDrizzle, night: CloudDrizzle, glow: ['bg-sky-200', 'bg-sky-300'] },
  55: { label: 'Dense drizzle', day: CloudDrizzle, night: CloudDrizzle, glow: ['bg-sky-300', 'bg-sky-400'] },
  61: { label: 'Slight rain', day: CloudRain, night: CloudRain, glow: ['bg-sky-300', 'bg-blue-300'] },
  63: { label: 'Moderate rain', day: CloudRain, night: CloudRain, glow: ['bg-sky-400', 'bg-blue-400'] },
  65: { label: 'Heavy rain', day: CloudRain, night: CloudRain, glow: ['bg-blue-400', 'bg-blue-500'] },
  71: { label: 'Light snow', day: CloudSnow, night: CloudSnow, glow: ['bg-slate-50', 'bg-sky-100'] },
  73: { label: 'Moderate snow', day: CloudSnow, night: CloudSnow, glow: ['bg-slate-50', 'bg-sky-100'] },
  75: { label: 'Heavy snow', day: CloudSnow, night: CloudSnow, glow: ['bg-slate-50', 'bg-sky-200'] },
  80: { label: 'Rain showers', day: CloudRain, night: CloudRain, glow: ['bg-sky-300', 'bg-blue-300'] },
  81: { label: 'Heavy showers', day: CloudRain, night: CloudRain, glow: ['bg-sky-400', 'bg-blue-400'] },
  82: { label: 'Violent showers', day: CloudRain, night: CloudRain, glow: ['bg-blue-400', 'bg-blue-500'] },
  85: { label: 'Snow showers', day: CloudSnow, night: CloudSnow, glow: ['bg-slate-50', 'bg-sky-100'] },
  86: { label: 'Heavy snow showers', day: CloudSnow, night: CloudSnow, glow: ['bg-slate-50', 'bg-sky-200'] },
  95: { label: 'Thunderstorm', day: CloudLightning, night: CloudLightning, glow: ['bg-amber-200', 'bg-violet-300'] },
  96: { label: 'Thunderstorm with hail', day: CloudLightning, night: CloudLightning, glow: ['bg-amber-200', 'bg-violet-400'] },
  99: { label: 'Thunderstorm with heavy hail', day: CloudLightning, night: CloudLightning, glow: ['bg-amber-200', 'bg-violet-400'] },
}

const FALLBACK = { label: 'Forecast available', day: Cloud, night: Cloud, glow: ['bg-slate-100', 'bg-slate-300'] }

export function getWeatherMeta(code, isDay = 1) {
  const entry = CODES[code] ?? FALLBACK
  return {
    label: entry.label,
    Icon: isDay ? entry.day : entry.night,
    glow: entry.glow,
  }
}
