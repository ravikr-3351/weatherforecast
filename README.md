# Weather Forecast System

A modern, responsive weather application that provides current weather conditions and 5-day forecasts using the OpenWeatherMap API.

## Features

- 🌍 **Location-based Weather**: Automatically detect your location or search by city
- 📱 **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- 🎨 **Dynamic Themes**: Weather-based background themes that change with conditions
- 🌙 **Dark Mode**: Toggle between light and dark themes
- 🌡️ **Unit Conversion**: Switch between Celsius (°C) and Fahrenheit (°F)
- ⭐ **Favorites**: Save and manage your favorite cities
- 📊 **5-Day Forecast**: Detailed weather predictions for the next 5 days
- 🔍 **City Search**: Search weather for any city worldwide
- 🛠️ **Debug Tools**: Built-in geolocation testing tools
- 🌡️ **Comprehensive Data**: Temperature, humidity, wind speed, pressure, visibility, sunrise/sunset times
- ⚡ **Fast & Reliable**: Optimized performance with error handling
- 💾 **Persistent Settings**: Remembers your preferences (units, theme, favorites)

## Technologies Used

- HTML5
- CSS3 (with CSS Variables and Flexbox)
- JavaScript (ES6+)
- OpenWeatherMap API
- Google Fonts (Inter)

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/weather-forecast-system.git
   cd weather-forecast-system
   ```

2. **Get an API Key**
   - Sign up at [OpenWeatherMap](https://openweathermap.org/api)
   - Get your free API key
   - Replace the API key in `script.js` (line 75 and other locations)

3. **Open the application**
   - Open `index.html` in your web browser
   - Or use a local server for better geolocation support:
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js
     npx http-server
     ```

## API Key Setup

Replace `a24d38d6d3af209e78585534f20623cd` in `script.js` with your own OpenWeatherMap API key.

**Important**: For security reasons, geolocation only works on HTTPS in production. For local development, use `localhost` or `127.0.0.1`.

## API Key Setup

Replace `a24d38d6d3af209e78585534f20623cd` in `script.js` with your own OpenWeatherMap API key.

## Features in Detail

### Current Weather
- Real-time temperature with "feels like" temperature
- Weather conditions and descriptions
- Location display with country
- Humidity percentage
- Wind speed and direction
- Atmospheric pressure
- Visibility distance
- Sunrise and sunset times
- Favorite city toggle

### 5-Day Forecast
- Daily high/low temperatures
- Weather conditions for each day
- Humidity information
- Scrollable forecast cards

### Location Services
- Automatic GPS location detection
- IP-based location fallback
- Manual city search functionality
- Geolocation permission handling

### User Experience
- Unit conversion (Celsius/Fahrenheit)
- Dark/Light mode toggle
- Favorite cities management
- Persistent user preferences
- Responsive design for all devices
- Loading states and error handling

### Responsive Design
- Mobile-first approach
- Adaptive layouts for all screen sizes
- Touch-friendly interface

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Security Note

Geolocation requires HTTPS in production. For local development, use `localhost` or `127.0.0.1`.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- Weather data provided by [OpenWeatherMap](https://openweathermap.org/)
- Icons from various free icon libraries
- Font: [Inter](https://fonts.google.com/specimen/Inter) by Google Fonts