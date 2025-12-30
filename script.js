// Global variables
let currentUnits = 'metric'; // 'metric' or 'imperial'
let currentLat = null;
let currentLon = null;
let currentCity = null;
let isDarkMode = false;

// Unit conversion functions
function setUnits(units) {
  currentUnits = units;

  // Update button states
  document.getElementById('celsiusBtn').classList.toggle('active', units === 'metric');
  document.getElementById('fahrenheitBtn').classList.toggle('active', units === 'imperial');

  // Refresh weather data if we have coordinates or city
  if (currentLat && currentLon) {
    const isForecastActive = document.getElementById("forecast").style.display !== "none";
    if (isForecastActive) {
      getForecast(currentLat, currentLon);
    } else {
      getCurrentWeather(currentLat, currentLon);
    }
  } else if (currentCity) {
    const isForecastActive = document.getElementById("forecast").style.display !== "none";
    if (isForecastActive) {
      getForecastByCity(currentCity);
    } else {
      getCurrentWeatherByCity(currentCity);
    }
  }
}

function convertTemp(temp) {
  if (currentUnits === 'imperial') {
    return Math.round((temp * 9/5) + 32);
  }
  return Math.round(temp);
}

function convertWindSpeed(speed) {
  if (currentUnits === 'imperial') {
    return (speed * 2.237).toFixed(1); // m/s to mph
  }
  return speed.toFixed(1);
}

function getUnitSymbol() {
  return currentUnits === 'imperial' ? '°F' : '°C';
}

function getWindUnit() {
  return currentUnits === 'imperial' ? 'mph' : 'm/s';
}

function getVisibilityUnit() {
  return currentUnits === 'imperial' ? 'mi' : 'km';
}

function convertVisibility(visibility) {
  if (currentUnits === 'imperial') {
    return (visibility * 0.621371).toFixed(1); // km to miles
  }
  return visibility;
}

function toggleDarkMode() {
  isDarkMode = !isDarkMode;
  const darkModeBtn = document.getElementById('darkModeBtn');

  if (isDarkMode) {
    document.body.classList.add('dark-mode');
    darkModeBtn.textContent = '☀️';
    darkModeBtn.title = 'Switch to Light Mode';
  } else {
    document.body.classList.remove('dark-mode');
    darkModeBtn.textContent = '🌙';
    darkModeBtn.title = 'Switch to Dark Mode';
  }

  // Save preference to localStorage
  localStorage.setItem('darkMode', isDarkMode);
}

// Favorites functionality
function toggleFavorite(cityName) {
  let favorites = getFavorites();

  if (favorites.includes(cityName)) {
    favorites = favorites.filter(city => city !== cityName);
  } else {
    favorites.push(cityName);
  }

  localStorage.setItem('weatherFavorites', JSON.stringify(favorites));
  updateFavoriteButton(cityName);
  updateAddFavoriteButton(cityName);
}

function isCityFavorite(cityName) {
  const favorites = getFavorites();
  return favorites.includes(cityName);
}

function getFavorites() {
  const favorites = localStorage.getItem('weatherFavorites');
  return favorites ? JSON.parse(favorites) : [];
}

function updateFavoriteButton(cityName) {
  const button = document.getElementById(`fav-${cityName.replace(/\s+/g, '-')}`);
  if (button) {
    button.textContent = isCityFavorite(cityName) ? '⭐' : '☆';
  }
}

function updateAddFavoriteButton(cityName) {
  const button = document.querySelector('.add-favorite-btn');
  if (button) {
    button.textContent = isCityFavorite(cityName) ? '⭐ Remove from Favorites' : '☆ Add to Favorites';
  }
}

function showFavorites() {
  document.getElementById("result").style.display = "block";
  document.getElementById("forecast").style.display = "none";
  document.getElementById("currentBtn").classList.remove("active");
  document.getElementById("forecastBtn").classList.remove("active");
  document.getElementById("favoritesBtn").classList.add("active");

  const favorites = getFavorites();

  if (favorites.length === 0) {
    document.getElementById("result").innerHTML =
      '<div class="weather-info"><div class="weather-main"><h3>No Favorite Cities</h3><p>Add cities to your favorites by clicking the star icon when viewing weather.</p></div></div>';
    return;
  }

  let favoritesHTML = '<div class="weather-info"><div class="weather-main"><h3>⭐ Favorite Cities</h3></div><div class="favorites-list">';

  favorites.forEach(city => {
    favoritesHTML += `
      <div class="favorite-city" onclick="getWeatherByCity('${city}')">
        <span class="city-name">${city}</span>
        <button onclick="event.stopPropagation(); toggleFavorite('${city}')" class="remove-fav-btn">❌</button>
      </div>
    `;
  });

  favoritesHTML += '</div></div>';
  document.getElementById("result").innerHTML = favoritesHTML;
}

function getWeather() {
  const isForecastActive = document.getElementById("forecast").style.display !== "none";

  console.log('Getting weather, forecast active:', isForecastActive);
  console.log('Protocol:', location.protocol, 'Hostname:', location.hostname);

  if (isForecastActive) {
    document.getElementById("forecast").innerHTML = '<div class="location-status"><span class="loading-spinner"></span>Detecting your location...<br><small>Please allow location access when prompted</small></div>';
  } else {
    document.getElementById("result").innerHTML = '<div class="location-status"><span class="loading-spinner"></span>Detecting your location...<br><small>Please allow location access when prompted</small></div>';
  }

// Global variables
let currentUnits = 'metric'; // 'metric' or 'imperial'
let currentLat = null;
let currentLon = null;
let currentCity = null;

  if (!navigator.geolocation) {
    console.error('Geolocation not supported');
    const message = '<div class="error-message">❌ Geolocation is not supported by this browser.<br><br>Please use the city search instead.</div>';
    if (isForecastActive) {
      document.getElementById("forecast").innerHTML = message;
    } else {
      document.getElementById("result").innerHTML = message;
    }
    return;
  }

  // Check if we're on HTTPS or localhost
  const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  console.log('Is secure connection:', isSecure);

  if (!isSecure) {
    console.warn('Not on secure connection');
    const message = '<div class="warning-message">⚠️ Location access requires HTTPS.<br><br>For security reasons, geolocation only works on secure connections (HTTPS) or localhost.<br><br>Please use the city search instead or access this app via HTTPS.</div>';
    if (isForecastActive) {
      document.getElementById("forecast").innerHTML = message;
    } else {
      document.getElementById("result").innerHTML = message;
    }
    return;
  }

  const options = {
    enableHighAccuracy: true,
    timeout: 10000, // 10 seconds
    maximumAge: 300000 // 5 minutes
  };

  console.log('Requesting geolocation...');
  navigator.geolocation.getCurrentPosition(
    (position) => {
      console.log('Geolocation success:', position.coords);
      showWeatherAndForecast(position, isForecastActive);
    },
    (error) => {
      console.error('Geolocation error:', error);
      // Try IP-based location as fallback
      if (error.code === error.PERMISSION_DENIED || error.code === error.TIMEOUT) {
        console.log('Trying IP-based fallback...');
        getLocationByIP(isForecastActive);
      } else {
        showError(error, isForecastActive);
      }
    },
    options
  );
}

function showWeatherAndForecast(position, isForecastActive) {
  let lat = position.coords.latitude;
  let lon = position.coords.longitude;

  // Show loading state
  const loadingMessage = '<div class="location-status"><span class="loading-spinner"></span>Fetching weather data...</div>';
  if (isForecastActive) {
    document.getElementById("forecast").innerHTML = loadingMessage;
  } else {
    document.getElementById("result").innerHTML = loadingMessage;
  }

  if (isForecastActive) {
    getForecast(lat, lon);
  } else {
    getCurrentWeather(lat, lon);
  }
}

function getCurrentWeather(lat, lon) {
  currentLat = lat;
  currentLon = lon;
  currentCity = null; // Clear city when using coordinates

  let apiKey = "a24d38d6d3af209e78585534f20623cd";
  let url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

  fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error('Unable to fetch weather data. Check API key or network.');
      }
      return response.json();
    })
    .then(data => {
      // Set weather theme based on main weather condition
      setWeatherTheme(data.weather[0].main);

      // Get additional data
      const sunrise = new Date(data.sys.sunrise * 1000);
      const sunset = new Date(data.sys.sunset * 1000);
      const visibility = (data.visibility / 1000).toFixed(1); // Convert to km

      document.getElementById("result").innerHTML =
        `<div class="weather-info">
           <div class="weather-main">
             <div class="weather-location">
               📍 ${data.name}, ${data.sys.country}
               <button onclick="toggleFavorite('${data.name}')" class="favorite-btn" id="fav-${data.name.replace(/\s+/g, '-')}">
                 ${isCityFavorite(data.name) ? '⭐' : '☆'}
               </button>
             </div>
             <div class="weather-temp">${convertTemp(data.main.temp)}${getUnitSymbol()}</div>
             <div class="weather-desc">${data.weather[0].description}</div>
             <div class="weather-feels">Feels like ${convertTemp(data.main.feels_like)}${getUnitSymbol()}</div>
           </div>

           <div class="weather-details">
             <div class="detail-row">
               <div class="detail-item">
                 <span class="detail-icon">💧</span>
                 <span class="detail-label">Humidity</span>
                 <span class="detail-value">${data.main.humidity}%</span>
               </div>
               <div class="detail-item">
                 <span class="detail-icon">🌪️</span>
                 <span class="detail-label">Wind</span>
                 <span class="detail-value">${convertWindSpeed(data.wind.speed)} ${getWindUnit()}</span>
               </div>
             </div>

             <div class="detail-row">
               <div class="detail-item">
                 <span class="detail-icon">📊</span>
                 <span class="detail-label">Pressure</span>
                 <span class="detail-value">${data.main.pressure} hPa</span>
               </div>
               <div class="detail-item">
                 <span class="detail-icon">👁️</span>
                 <span class="detail-label">Visibility</span>
                 <span class="detail-value">${convertVisibility(visibility)} ${getVisibilityUnit()}</span>
               </div>
             </div>

             <div class="detail-row">
               <div class="detail-item">
                 <span class="detail-icon">🌅</span>
                 <span class="detail-label">Sunrise</span>
                 <span class="detail-value">${sunrise.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
               </div>
               <div class="detail-item">
                 <span class="detail-icon">🌇</span>
                 <span class="detail-label">Sunset</span>
                 <span class="detail-value">${sunset.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
               </div>
             </div>
           </div>

           <div class="favorite-section">
             <button onclick="toggleFavorite('${data.name}')" class="add-favorite-btn">
               ${isCityFavorite(data.name) ? '⭐ Remove from Favorites' : '☆ Add to Favorites'}
             </button>
           </div>
         </div>`;
    })
    .catch(error => {
      document.getElementById("result").innerHTML = "Error: " + error.message;
    });
}

function showError(error, isForecastActive) {
  let message = "";
  let suggestion = "";

  switch(error.code) {
    case error.PERMISSION_DENIED:
      message = "❌ Location access denied";
      suggestion = "Please allow location access in your browser settings and try again, or use the city search below.";
      break;
    case error.POSITION_UNAVAILABLE:
      message = "❌ Location information unavailable";
      suggestion = "Your device couldn't determine your location. Please check your GPS settings or use the city search below.";
      break;
    case error.TIMEOUT:
      message = "⏰ Location request timed out";
      suggestion = "The location request took too long. Please try again or use the city search below.";
      break;
    default:
      message = "❌ An unknown location error occurred";
      suggestion = "Please try again or use the city search below.";
      break;
  }

  const fullMessage = `<div class="error-message">${message}<br><br>${suggestion}</div><br><input type="text" id="city" placeholder="Enter city name"><br><button onclick="getWeatherByCity()" class="search-btn">🔍 Check Weather</button>`;

  if (isForecastActive) {
    document.getElementById("forecast").innerHTML = fullMessage;
  } else {
    document.getElementById("result").innerHTML = fullMessage;
  }
}

// Fallback: Try to get location by IP
function getLocationByIP(isForecastActive) {
  console.log('Trying IP-based location...');

  if (isForecastActive) {
    document.getElementById("forecast").innerHTML = '<div class="location-status"><span class="loading-spinner"></span>Detecting location by IP...</div>';
  } else {
    document.getElementById("result").innerHTML = '<div class="location-status"><span class="loading-spinner"></span>Detecting location by IP...</div>';
  }

  // Using a free IP geolocation service
  fetch('https://ipapi.co/json/')
    .then(response => response.json())
    .then(data => {
      if (data.latitude && data.longitude) {
        console.log('IP location success:', data.city, data.latitude, data.longitude);

        // Show loading state
        const loadingMessage = '<div class="location-status">📡 Fetching weather data...</div>';
        if (isForecastActive) {
          document.getElementById("forecast").innerHTML = loadingMessage;
        } else {
          document.getElementById("result").innerHTML = loadingMessage;
        }

        if (isForecastActive) {
          getForecast(data.latitude, data.longitude);
        } else {
          getCurrentWeather(data.latitude, data.longitude);
        }
      } else {
        throw new Error('Could not determine location from IP');
      }
    })
    .catch(error => {
      console.error('IP location failed:', error);
      const fallbackMessage = '<div class="warning-message">⚠️ Could not determine your location automatically.<br><br>Please enter your city name below.</div><br><input type="text" id="city" placeholder="Enter city name"><br><button onclick="getWeatherByCity()" class="search-btn">🔍 Check Weather</button>';

      if (isForecastActive) {
        document.getElementById("forecast").innerHTML = fallbackMessage;
      } else {
        document.getElementById("result").innerHTML = fallbackMessage;
      }
    });
}

function getWeatherByCity() {
  let city = document.getElementById("city").value;
  if (!city) {
    const message = "Please enter a city name";
    const isForecastActive = document.getElementById("forecast").style.display !== "none";
    if (isForecastActive) {
      document.getElementById("forecast").innerHTML = message;
    } else {
      document.getElementById("result").innerHTML = message;
    }
    return;
  }

  const isForecastActive = document.getElementById("forecast").style.display !== "none";

  if (isForecastActive) {
    document.getElementById("forecast").innerHTML = '<div class="location-status"><span class="loading-spinner"></span>Fetching forecast...</div>';
    getForecastByCity(city);
  } else {
    document.getElementById("result").innerHTML = '<div class="location-status"><span class="loading-spinner"></span>Fetching weather...</div>';
    getCurrentWeatherByCity(city);
  }
}

function getCurrentWeatherByCity(city) {
  currentCity = city;
  currentLat = null; // Clear coordinates when using city
  currentLon = null;

  let apiKey = "a24d38d6d3af209e78585534f20623cd";
  let url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

  fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error('City not found or API error');
      }
      return response.json();
    })
    .then(data => {
      // Set weather theme based on main weather condition
      setWeatherTheme(data.weather[0].main);

      // Get additional data
      const sunrise = new Date(data.sys.sunrise * 1000);
      const sunset = new Date(data.sys.sunset * 1000);
      const visibility = (data.visibility / 1000).toFixed(1); // Convert to km

      document.getElementById("result").innerHTML =
        `<div class="weather-info">
           <div class="weather-main">
             <div class="weather-location">
               📍 ${data.name}, ${data.sys.country}
               <button onclick="toggleFavorite('${data.name}')" class="favorite-btn" id="fav-${data.name.replace(/\s+/g, '-')}">
                 ${isCityFavorite(data.name) ? '⭐' : '☆'}
               </button>
             </div>
             <div class="weather-temp">${convertTemp(data.main.temp)}${getUnitSymbol()}</div>
             <div class="weather-desc">${data.weather[0].description}</div>
             <div class="weather-feels">Feels like ${convertTemp(data.main.feels_like)}${getUnitSymbol()}</div>
           </div>

           <div class="weather-details">
             <div class="detail-row">
               <div class="detail-item">
                 <span class="detail-icon">💧</span>
                 <span class="detail-label">Humidity</span>
                 <span class="detail-value">${data.main.humidity}%</span>
               </div>
               <div class="detail-item">
                 <span class="detail-icon">🌪️</span>
                 <span class="detail-label">Wind</span>
                 <span class="detail-value">${convertWindSpeed(data.wind.speed)} ${getWindUnit()}</span>
               </div>
             </div>

             <div class="detail-row">
               <div class="detail-item">
                 <span class="detail-icon">📊</span>
                 <span class="detail-label">Pressure</span>
                 <span class="detail-value">${data.main.pressure} hPa</span>
               </div>
               <div class="detail-item">
                 <span class="detail-icon">👁️</span>
                 <span class="detail-label">Visibility</span>
                 <span class="detail-value">${convertVisibility(visibility)} ${getVisibilityUnit()}</span>
               </div>
             </div>

             <div class="detail-row">
               <div class="detail-item">
                 <span class="detail-icon">🌅</span>
                 <span class="detail-label">Sunrise</span>
                 <span class="detail-value">${sunrise.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
               </div>
               <div class="detail-item">
                 <span class="detail-icon">🌇</span>
                 <span class="detail-label">Sunset</span>
                 <span class="detail-value">${sunset.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
               </div>
             </div>
           </div>

           <div class="favorite-section">
             <button onclick="toggleFavorite('${data.name}')" class="add-favorite-btn">
               ${isCityFavorite(data.name) ? '⭐ Remove from Favorites' : '☆ Add to Favorites'}
             </button>
           </div>
         </div>`;
    })
    .catch(error => {
      document.getElementById("result").innerHTML = "Error: " + error.message + '<br><br><input type="text" id="city" placeholder="Enter city name"><br><button onclick="getWeatherByCity()" class="search-btn">🔍 Check Weather</button>';
    });
}

// Tab switching functions
function showCurrentWeather() {
  document.getElementById("result").style.display = "block";
  document.getElementById("forecast").style.display = "none";
  document.getElementById("currentBtn").classList.add("active");
  document.getElementById("forecastBtn").classList.remove("active");
  // Reset to default theme when switching tabs
  resetWeatherTheme();
}

function showForecast() {
  document.getElementById("result").style.display = "none";
  document.getElementById("forecast").style.display = "block";
  document.getElementById("currentBtn").classList.remove("active");
  document.getElementById("forecastBtn").classList.add("active");
  // Reset to default theme when switching tabs
  resetWeatherTheme();
}

// Forecast functions
function getForecast(lat, lon) {
  let apiKey = "a24d38d6d3af209e78585534f20623cd";
  let url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

  fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error('Unable to fetch forecast data. Check API key or network.');
      }
      return response.json();
    })
    .then(data => {
      displayForecast(data);
    })
    .catch(error => {
      document.getElementById("forecast").innerHTML = "Error: " + error.message;
    });
}

function getForecastByCity(city) {
  let apiKey = "a24d38d6d3af209e78585534f20623cd";
  let url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  fetch(url)
    .then(response => {
      if (!response.ok) {
        throw new Error('City not found or API error');
      }
      return response.json();
    })
    .then(data => {
      displayForecast(data);
    })
    .catch(error => {
      document.getElementById("forecast").innerHTML = "Error: " + error.message;
    });
}

function displayForecast(data) {
  const forecastContainer = document.getElementById("forecast");
  const dailyForecasts = {};

  // Group forecast by date
  data.list.forEach(item => {
    const date = new Date(item.dt * 1000);
    const dateKey = date.toDateString();

    if (!dailyForecasts[dateKey]) {
      dailyForecasts[dateKey] = {
        date: date,
        temps: [],
        weather: item.weather[0],
        humidity: item.main.humidity
      };
    }

    dailyForecasts[dateKey].temps.push(item.main.temp);
  });

  // Set weather theme based on today's weather (first day in forecast)
  const firstDayKey = Object.keys(dailyForecasts)[0];
  if (firstDayKey && dailyForecasts[firstDayKey]) {
    setWeatherTheme(dailyForecasts[firstDayKey].weather.main);
  }

  // Create forecast HTML
  let forecastHTML = '<div class="forecast-container">';

  Object.keys(dailyForecasts).slice(0, 5).forEach(dateKey => {
    const day = dailyForecasts[dateKey];
    const avgTemp = convertTemp(day.temps.reduce((a, b) => a + b, 0) / day.temps.length);
    const maxTemp = convertTemp(Math.max(...day.temps));
    const minTemp = convertTemp(Math.min(...day.temps));

    const dayName = day.date.toLocaleDateString('en-US', { weekday: 'short' });
    const monthDay = day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    forecastHTML += `
      <div class="forecast-day">
        <div class="forecast-date">${dayName}<br>${monthDay}</div>
        <div class="forecast-temp">${avgTemp}${getUnitSymbol()}</div>
        <div class="forecast-desc">${day.weather.description}</div>
        <div class="forecast-details">
          <div class="forecast-detail">
            <span>H:${maxTemp}°</span>
            <span>L:${minTemp}°</span>
          </div>
          <div class="forecast-detail">
            <span>💧</span>
            <span>${day.humidity}%</span>
          </div>
        </div>
      </div>
    `;
  });

  forecastHTML += '</div>';
  forecastContainer.innerHTML = forecastHTML;
}

// Weather theme function
function setWeatherTheme(weatherMain) {
  // Remove all existing weather classes
  document.body.className = document.body.className.replace(/weather-\w+/g, '').trim();

  // Add the appropriate weather class
  const weatherClass = `weather-${weatherMain.toLowerCase()}`;
  document.body.classList.add(weatherClass);

  console.log('Weather theme set to:', weatherClass);
}

// Reset to default theme
function resetWeatherTheme() {
  document.body.className = document.body.className.replace(/weather-\w+/g, '').trim();
  document.body.classList.add('weather-default');
}

// Initialize the app
window.onload = function() {
  // Load dark mode preference
  const savedDarkMode = localStorage.getItem('darkMode');
  if (savedDarkMode === 'true') {
    isDarkMode = true;
    document.body.classList.add('dark-mode');
    document.getElementById('darkModeBtn').textContent = '☀️';
  }

  // Set default theme
  resetWeatherTheme();

  // Check permission status on load
  checkGeolocationPermission().then(function(result) {
    console.log('Geolocation permission:', result.state);
  });
};
