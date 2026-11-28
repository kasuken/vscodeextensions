# Current Weather

Show current weather near your approximate IP-based location in the VS Code status bar.

![Current Weather showing overcast weather and 12°C in Seattle in the VS Code status bar.](images/status-bar.png)

## Features

- Displays the current temperature and weather conditions.
- Refreshes every 30 minutes or on demand with **Current Weather: Refresh**.
- Uses Open-Meteo for weather and ipapi.co for approximate IP geolocation. No API key is required.
- Does not show pop-up notifications during routine refreshes.

## Privacy

To find approximate coordinates, the extension requests your network's public IP location from ipapi.co. It then requests current weather for those coordinates from Open-Meteo. The extension does not store or transmit this information elsewhere.

## Requirements

Visual Studio Code 1.148 or later and an internet connection.

## Development

Run `npm test` from this directory.
