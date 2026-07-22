import { useCallback, useEffect, useState } from 'react'
import { Droplets, LoaderCircle, MapPin, RefreshCw, Search, TriangleAlert, Wind } from 'lucide-react'
import WeatherIcon from './WeatherIcon'
import { getWeatherMeta } from './weatherMeta'

const HOURS_TO_SHOW = 5

function localDateLabel(dateStr, index) {
  if (index === 0) return 'Today'
  const [year, month, day] = dateStr.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', { weekday: 'short' })
}

function hourLabel(isoTime, index) {
  if (index === 0) return 'Now'
  return isoTime.split('T')[1]
}

function App() {
  const [activeCity, setActiveCity] = useState('London')
  const [cityInput, setCityInput] = useState('London')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const fetchWeather = useCallback(async (cityName, signal) => {
    const trimmedCity = cityName.trim()

    if (!trimmedCity) {
      setLoading(false)
      setError('Enter a city name to search.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const geocodeResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmedCity)}&count=1&language=en&format=json`,
        { signal },
      )

      if (!geocodeResponse.ok) {
        throw new Error('Unable to resolve the city right now.')
      }

      const geocodeData = await geocodeResponse.json()
      const location = geocodeData.results?.[0]

      if (!location) {
        throw new Error(`We couldn’t find “${trimmedCity}”. Try another city.`)
      }

      const params = new URLSearchParams({
        latitude: location.latitude,
        longitude: location.longitude,
        current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
        hourly: 'temperature_2m,weather_code,is_day',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
        timezone: 'auto',
        forecast_days: '7',
      })

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
        { signal },
      )

      if (!weatherResponse.ok) {
        throw new Error('The weather service is unavailable at the moment.')
      }

      const weatherData = await weatherResponse.json()
      const current = weatherData.current
      const hourly = weatherData.hourly
      const daily = weatherData.daily

      const startIndex = Math.max(0, hourly.time.findIndex((t) => t >= current.time))
      const hourlyForecast = hourly.time
        .slice(startIndex, startIndex + HOURS_TO_SHOW)
        .map((time, index) => ({
          label: hourLabel(time, index),
          temp: Math.round(hourly.temperature_2m[startIndex + index]),
          code: hourly.weather_code[startIndex + index],
          isDay: hourly.is_day[startIndex + index],
        }))

      const dailyForecast = daily.time.map((date, index) => ({
        label: localDateLabel(date, index),
        code: daily.weather_code[index],
        tempMax: Math.round(daily.temperature_2m_max[index]),
        tempMin: Math.round(daily.temperature_2m_min[index]),
        precipProbability: daily.precipitation_probability_max[index],
      }))

      setWeather({
        city: location.name,
        country: location.country,
        temp: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
        code: current.weather_code,
        isDay: current.is_day,
        hourlyForecast,
        dailyForecast,
      })
    } catch (err) {
      if (err.name === 'AbortError') {
        return
      }

      setWeather(null)
      setError(err.message || 'Something went wrong while fetching weather.')
    } finally {
      if (!signal.aborted) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: kicks off the data fetch on mount/city change/refresh
    fetchWeather(activeCity, controller.signal)

    return () => controller.abort()
  }, [activeCity, fetchWeather, refreshKey])

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmedCity = cityInput.trim()

    if (!trimmedCity) {
      setError('Enter a city name to search.')
      setWeather(null)
      return
    }

    setActiveCity(trimmedCity)
  }

  const handleRefresh = () => {
    setRefreshKey((current) => current + 1)
  }

  const today = weather?.dailyForecast?.[0]
  const tomorrow = weather?.dailyForecast?.[1]
  const upcoming = weather?.dailyForecast?.slice(2, 4) ?? []
  const currentMeta = weather ? getWeatherMeta(weather.code, weather.isDay) : null
  const tomorrowMeta = tomorrow ? getWeatherMeta(tomorrow.code, 1) : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#c7d2e8] via-[#a9b8d8] to-[#8a9cc2] px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-semibold text-white drop-shadow-sm">Weather Snapshot</h1>

          <div className="flex flex-col gap-2 sm:flex-row">
            <form onSubmit={handleSubmit} className="relative flex-1 sm:w-72">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={cityInput}
                onChange={(event) => setCityInput(event.target.value)}
                placeholder="Try Paris or Tokyo"
                className="w-full rounded-full border border-white/40 bg-white/30 py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder-slate-600 outline-none backdrop-blur-md focus:border-white/70"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/80 p-1.5 text-white transition hover:bg-slate-900"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/30 px-4 py-2.5 text-sm font-medium text-slate-900 backdrop-blur-md transition hover:bg-white/45"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-[2rem] border border-white/30 bg-white/20 p-16 text-center backdrop-blur-md">
            <LoaderCircle className="h-10 w-10 animate-spin text-white" />
            <p className="text-white/90">Fetching the latest weather...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 rounded-[2rem] border border-white/30 bg-white/20 p-12 text-center backdrop-blur-md">
            <TriangleAlert className="h-10 w-10 text-rose-100" />
            <p className="text-lg font-semibold text-white">We hit a snag</p>
            <p className="text-white/80">{error}</p>
          </div>
        ) : weather ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {/* Column 1: current + hourly */}
            <div className="flex flex-col gap-5">
              <div className="rounded-[2rem] border border-white/30 bg-white/25 p-6 text-white shadow-lg shadow-slate-900/10 backdrop-blur-md">
                <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                  {weather.city}, {weather.country}
                </p>
                <div className="mt-3 flex justify-center">
                  <WeatherIcon code={weather.code} isDay={weather.isDay} size={96} iconSize={44} />
                </div>
                <p className="mt-3 text-center text-lg font-medium">{currentMeta.label}</p>
                <p className="text-center text-6xl font-semibold">{weather.temp}°</p>
                {today && (
                  <p className="text-center text-white/70">
                    H:{today.tempMax}° L:{today.tempMin}°
                  </p>
                )}

                <div className="mt-6 grid grid-cols-3 gap-3">
                  <div className="flex flex-col items-center gap-1 rounded-2xl bg-white/15 py-3">
                    <Wind className="h-5 w-5" />
                    <span className="text-sm font-semibold">{weather.windSpeed}km/h</span>
                    <span className="text-xs text-white/70">Wind</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 rounded-2xl bg-white/15 py-3">
                    <Droplets className="h-5 w-5" />
                    <span className="text-sm font-semibold">{today?.precipProbability ?? 0}%</span>
                    <span className="text-xs text-white/70 text-center">Chance of Rain</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 rounded-2xl bg-white/15 py-3">
                    <Droplets className="h-5 w-5" />
                    <span className="text-sm font-semibold">{weather.humidity}%</span>
                    <span className="text-xs text-white/70">Humidity</span>
                  </div>
                </div>
              </div>

              <div className="rounded-[2rem] border border-white/30 bg-white/25 p-6 text-white shadow-lg shadow-slate-900/10 backdrop-blur-md">
                <div className="flex items-end justify-between">
                  {weather.hourlyForecast.map((hour) => (
                    <div key={hour.label} className="flex flex-col items-center gap-2">
                      <span className="text-xl font-semibold">{hour.temp}°</span>
                      <WeatherIcon code={hour.code} isDay={hour.isDay} size={40} iconSize={20} />
                      <span className="text-xs text-white/70">{hour.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2: tomorrow + upcoming preview */}
            <div className="flex flex-col gap-5">
              <div className="rounded-[2rem] border border-white/30 bg-white/25 p-6 text-white shadow-lg shadow-slate-900/10 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-white/80">Tomorrow</p>
                    <p className="text-4xl font-semibold">
                      {tomorrow?.tempMax}°<span className="text-lg text-white/70">/{tomorrow?.tempMin}°</span>
                    </p>
                    <p className="mt-1 text-white/80">{tomorrowMeta?.label}</p>
                  </div>
                  <WeatherIcon code={tomorrow?.code} isDay={1} size={80} iconSize={38} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {upcoming.map((day) => (
                  <div
                    key={day.label}
                    className="flex flex-col items-center gap-1 rounded-[2rem] border border-white/30 bg-white/25 p-5 text-white shadow-lg shadow-slate-900/10 backdrop-blur-md"
                  >
                    <span className="text-2xl font-semibold">{day.tempMax}°</span>
                    <WeatherIcon code={day.code} isDay={1} size={48} iconSize={24} />
                    <span className="text-sm text-white/80 text-center">{getWeatherMeta(day.code, 1).label}</span>
                    <span className="text-xs text-white/60">{day.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: 7-day list */}
            <div className="rounded-[2rem] border border-white/30 bg-white/25 p-6 text-white shadow-lg shadow-slate-900/10 backdrop-blur-md">
              <div className="flex flex-col divide-y divide-white/15">
                {weather.dailyForecast.map((day) => {
                  const meta = getWeatherMeta(day.code, 1)
                  return (
                    <div key={day.label} className="flex items-center gap-3 py-3">
                      <span className="w-10 text-sm font-medium text-white/80">{day.label}</span>
                      <WeatherIcon code={day.code} isDay={1} size={32} iconSize={17} />
                      <span className="flex-1 text-sm text-white/90">{meta.label}</span>
                      <span className="text-sm font-semibold">{day.tempMax}°</span>
                      <span className="text-sm text-white/60">{day.tempMin}°</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default App
