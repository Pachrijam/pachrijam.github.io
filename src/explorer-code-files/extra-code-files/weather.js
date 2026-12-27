/*
  weather.js provides current weather functionality for Troy, New York City,
  London, Beijing, Canberra, and Scotch Plains using weather.gov and Open-Meteo.
*/

// location definitions ----------------------------------------------------------------------|
const weatherWidget = document.getElementById("weather-widget");
const weatherUpdated = document.getElementById("weather-updated");

const weatherLocations = [
  { name: "Troy, NY", latitude: 42.7284, longitude: -73.6918, source: "weather.gov" },
  { name: "New York City", latitude: 40.7128, longitude: -74.0060, source: "weather.gov" },
  { name: "London, UK", latitude: 51.5072, longitude: -0.1276, source: "open-meteo" },
  { name: "Beijing, China", latitude: 39.9042, longitude: 116.4074, source: "open-meteo" },
  { name: "Canberra, AU", latitude: -35.2809, longitude: 149.1300, source: "open-meteo" },
  { name: "Scotch Plains, NJ", latitude: 40.6551, longitude: -74.3899, source: "weather.gov" }
];

// shared helpers -----------------------------------------------------------------------------|
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// weather.gov forecast -----------------------------------------------------------------------|
async function fetchWeatherGov(location) {
  const pointsResponse = await fetch(
    `https://api.weather.gov/points/${location.latitude},${location.longitude}`
  );
  if (!pointsResponse.ok) {
    throw new Error("The weather.gov location data could not be loaded.");
  }

  const points = await pointsResponse.json();
  const forecastUrl = points.properties && points.properties.forecast;
  if (!forecastUrl) {
    throw new Error("A forecast URL was not returned.");
  }

  const forecastResponse = await fetch(forecastUrl);
  if (!forecastResponse.ok) {
    throw new Error("The forecast could not be loaded.");
  }

  const forecast = await forecastResponse.json();
  const period = forecast.properties && forecast.properties.periods &&
    forecast.properties.periods[0];
  if (!period) {
    throw new Error("Forecast data was missing.");
  }

  return {
    temperature: `${period.temperature}\u00b0${period.temperatureUnit}`,
    summary: period.shortForecast,
    detail: period.detailedForecast
  };
}

// Open-Meteo forecast ------------------------------------------------------------------------|
async function fetchOpenMeteo(location) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}` +
    `&longitude=${location.longitude}&current=temperature_2m,weather_code` +
    `&temperature_unit=celsius&timezone=auto`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("The international weather service could not be reached.");
  }

  const data = await response.json();
  const temperature = data.current && data.current.temperature_2m;
  if (temperature === undefined) {
    throw new Error("Current temperature data was missing.");
  }

  const weatherDescriptions = {
    0: "Clear sky", 1: "Mostly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Rime fog", 51: "Light drizzle", 53: "Drizzle",
    55: "Heavy drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain",
    71: "Light snow", 73: "Snow", 75: "Heavy snow", 80: "Rain showers",
    81: "Rain showers", 82: "Heavy rain showers", 95: "Thunderstorm"
  };

  return {
    temperature: `${Math.round(temperature)}\u00b0C`,
    summary: weatherDescriptions[data.current.weather_code] || "Current conditions",
    detail: `Updated at ${data.current.time || "the latest available time"}`
  };
}

// weather loading ----------------------------------------------------------------------------|
async function loadWeatherLocation(location) {
  try {
    if (location.source === "weather.gov") {
      return await fetchWeatherGov(location);
    }
    return await fetchOpenMeteo(location);
  } catch (error) {
    console.error(`Weather fetch failed for ${location.name}:`, error);
    return {
      temperature: "--",
      summary: "Unavailable",
      detail: "Weather data is unavailable right now."
    };
  }
}

// weather display ----------------------------------------------------------------------------|
async function renderWeather() {
  if (!weatherWidget) {
    return;
  }

  const results = await Promise.all(
    weatherLocations.map(async function (location) {
      return {
        location: location,
        weather: await loadWeatherLocation(location)
      };
    })
  );

  weatherWidget.innerHTML = results.map(function (result) {
    return `
      <article class="weather-card">
        <p class="weather-location">${escapeHtml(result.location.name)}</p>
        <p class="weather-temperature">${escapeHtml(result.weather.temperature)}</p>
        <p class="weather-summary">${escapeHtml(result.weather.summary)}</p>
        <p class="weather-detail">${escapeHtml(result.weather.detail)}</p>
      </article>
    `;
  }).join("");

  weatherWidget.classList.add("is-visible");
  if (weatherUpdated) {
    weatherUpdated.textContent = `Updated ${new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit"
    })}`;
  }
}

renderWeather();