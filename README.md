![](assets/banner.svg)

# Visual Studio Code Extensions

Five standalone extensions for Visual Studio Code. Check Bitcoin rates, weather, or your public IP in the status bar, and look up CSS initial values without leaving your editor.

## Install

Use **VS Code 1.148 or later**. Pick an extension below and select **Install** on its Marketplace listing. The four status bar extensions need an internet connection but no API key. CSS Initial Style Value works offline.

## Extension gallery

### Bitcoin Bar

Shows the latest published daily Bitcoin rate in USD, EUR, GBP, JPY, CAD, or AUD. Click the status bar item to check for an update, or change the currency and refresh interval in Settings.

![Bitcoin Bar showing a sample BTC rate of $90,542.37](bitcoin-bar/images/status-bar.png)

[Marketplace](https://marketplace.visualstudio.com/items?itemName=emanuelebartolesi.bitcoin-bar) · [Usage and settings](bitcoin-bar/README.md)

### WeatherBar

Shows the current temperature and conditions for a city you choose. Click the status bar item to set the city, or hover over it to see the feels-like temperature. Supports Celsius and Fahrenheit.

![WeatherBar showing partly cloudy weather and 18°C in London](weatherbar/images/status-bar.png)

[Marketplace](https://marketplace.visualstudio.com/items?itemName=emanuelebartolesi.weatherbar) · [Usage and settings](weatherbar/README.md)

### Current Weather

Shows the temperature and conditions near your approximate IP-based location, with no city to configure. Refreshes every 30 minutes or when you click the status bar item.

![Current Weather showing overcast weather and 12°C in Seattle](current-weather/images/status-bar.png)

[Marketplace](https://marketplace.visualstudio.com/items?itemName=emanuelebartolesi.current-weather) · [Usage and privacy](current-weather/README.md)

### My Public IP

Shows your public IPv4 or IPv6 address and refreshes it hourly. Click the status bar item to open IP details in your browser, or run **My Public IP: Refresh** to fetch it again.

![My Public IP showing the example address 203.0.113.42](my-public-ip/images/status-bar.png)

[Marketplace](https://marketplace.visualstudio.com/items?itemName=emanuelebartolesi.my-public-ip) · [Usage and privacy](my-public-ip/README.md)

### CSS Initial Style Value

Hover over a property in CSS, Less, Sass, or SCSS to see its initial value and, when available, a link to MDN.

![CSS hover showing static as the initial value for position, with a link to MDN](css-initial-style-value/images/hover.png)

[Marketplace](https://marketplace.visualstudio.com/items?itemName=emanuelebartolesi.css-initial-style-value) · [Usage](css-initial-style-value/README.md)

## Development

Each extension is a separate npm package. With Node.js 22 and npm installed, run `npm ci` and `npm test` from the extension's directory. Bitcoin Bar, WeatherBar, and CSS Initial Style Value also support `npm run compile`.

[MIT license](LICENSE)
