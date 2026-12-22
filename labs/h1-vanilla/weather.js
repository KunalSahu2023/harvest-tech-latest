// weather.js - real weather for a farm, from Open-Meteo (free, no API key needed)
const BASE = "https://api.open-meteo.com/v1/forecast";

// WMO weather codes -> short text (only the common ones)
const CODES = { 0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Fog", 51: "Drizzle", 61: "Rain", 63: "Rain", 65: "Heavy rain", 80: "Showers", 95: "Thunderstorm" };

export async function getWeather(lat, lon, { signal } = {}) {
    const url = `${BASE}?latitude=${lat}&longitude=${lon}` +
        "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Asia%2FKolkata";
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`Weather HTTP ${res.status}`);   // M18: fetch does NOT throw on 404/500
    const data = await res.json();
    const c = data.current;
    return {
        tempC: c.temperature_2m,
        humidity: c.relative_humidity_2m,
        windKph: c.wind_speed_10m,
        summary: CODES[c.weather_code] ?? `Code ${c.weather_code}`,
        time: c.time,
    };
}