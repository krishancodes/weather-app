const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherCard = document.getElementById("weatherCard");

// Fetch weather by city search
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) getWeather(city);
  else alert("Please enter a city name");
});

// Auto detect location on page load
window.addEventListener("load", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude } = pos.coords;
      getWeatherByCoords(latitude, longitude);
    }, () => {
      console.log("Geolocation denied. Use search.");
    });
  }
});

async function getWeather(city) {
  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`;
    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      alert("City not found!");
      weatherCard.style.display = "none";
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];
    getWeatherByCoords(latitude, longitude, name, country);

  } catch (err) {
    console.error(err);
    alert("Unable to fetch weather.");
  }
}

async function getWeatherByCoords(lat, lon, cityName="", countryName="") {
  try {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&timezone=auto&daily=sunrise,sunset`;
    const weatherRes = await fetch(weatherUrl);
    const weatherData = await weatherRes.json();
    const { temperature, windspeed, weathercode, time: currentTime } = weatherData.current_weather;
    const { sunrise, sunset } = weatherData.daily;

    // Update UI
    document.getElementById("cityName").textContent = cityName || "Your Location";
    document.getElementById("temp").textContent = `${temperature}°C`;
    document.getElementById("desc").textContent = getDescription(weathercode);
    document.getElementById("humidity").textContent = `Humidity: N/A`;
    document.getElementById("wind").textContent = `Wind: ${windspeed} km/h`;
    document.getElementById("sunrise").textContent = `Sunrise: ${formatTime(sunrise[0])}`;
    document.getElementById("sunset").textContent = `Sunset: ${formatTime(sunset[0])}`;
    document.getElementById("weatherIcon").src = getIcon(weathercode);

    // Calculate city’s current time properly
    const cityTime = new Date(currentTime);

    // Background based on city time
    document.body.style.background = getBackground(weathercode, sunrise[0], sunset[0], cityTime);

    weatherCard.style.display = "block";

  } catch (err) {
    console.error(err);
    alert("Unable to fetch weather data.");
  }
}

// Format time nicely
function formatTime(time) {
  return new Date(time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

// Weather code to description
function getDescription(code) {
  return {
    0: "Clear Sky ☀️",
    1: "Mainly Clear 🌤️",
    2: "Partly Cloudy ⛅",
    3: "Overcast ☁️",
    45: "Fog 🌫️",
    51: "Drizzle 🌦️",
    61: "Rain 🌧️",
    71: "Snow ❄️",
    80: "Rain Showers 🌦️",
    95: "Thunderstorm ⛈️"
  }[code] || "Unknown";
}

// Weather code to icon
function getIcon(code) {
  if (code === 0) return "https://cdn-icons-png.flaticon.com/512/869/869869.png";
  if ([1,2,3].includes(code)) return "https://cdn-icons-png.flaticon.com/512/1163/1163624.png";
  if (code>=51 && code<=67) return "https://cdn-icons-png.flaticon.com/512/1146/1146858.png";
  if (code>=71 && code<=77) return "https://cdn-icons-png.flaticon.com/512/642/642102.png";
  if (code>=80 && code<=82) return "https://cdn-icons-png.flaticon.com/512/1163/1163657.png";
  if (code>=95) return "https://cdn-icons-png.flaticon.com/512/1146/1146860.png";
  return "https://cdn-icons-png.flaticon.com/512/869/869869.png";
}

// Weather + day/night background
function getBackground(code, sunriseStr, sunsetStr, cityTime) {
  const sunrise = new Date(sunriseStr);
  const sunset = new Date(sunsetStr);

  const isDay = cityTime >= sunrise && cityTime <= sunset;

  if (!isDay) {
    return "linear-gradient(120deg, #0f2027, #203a43, #2c5364)"; // night
  } else {
    if (code === 0) return "linear-gradient(120deg, #f9d423, #ff4e50)"; // clear
    if ([1,2,3].includes(code)) return "linear-gradient(120deg, #89f7fe, #66a6ff)"; // cloudy
    if (code>=51 && code<=67) return "linear-gradient(120deg, #00c6fb, #005bea)"; // rain
    if (code>=71 && code<=77) return "linear-gradient(120deg, #E0EAFC, #CFDEF3)"; // snow
    if (code>=80 && code<=82) return "linear-gradient(120deg, #a1c4fd, #c2e9fb)"; // showers
    if (code>=95) return "linear-gradient(120deg, #373B44, #4286f4)"; // thunderstorm
  }
  return "linear-gradient(120deg, #74ABE2, #5563DE)"; // default
}
