import { getWeatherMeta } from './weatherMeta'

function WeatherIcon({ code, isDay = 1, size = 56, iconSize = 28 }) {
  const { Icon, glow } = getWeatherMeta(code, isDay)
  const [glowA, glowB] = glow

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className={`absolute inset-0 rounded-full ${glowA} opacity-70 blur-lg`}
        style={{ transform: 'translate(-10%, -10%) scale(0.75)' }}
      />
      <div
        className={`absolute inset-0 rounded-full ${glowB} opacity-60 blur-lg`}
        style={{ transform: 'translate(10%, 10%) scale(0.7)' }}
      />
      <Icon
        size={iconSize}
        className="absolute inset-0 m-auto text-white drop-shadow-[0_2px_6px_rgba(15,23,42,0.35)]"
        strokeWidth={1.75}
      />
    </div>
  )
}

export default WeatherIcon
