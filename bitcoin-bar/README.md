# Bitcoin Bar

See the latest published daily Bitcoin rate in your VS Code status bar. The extension checks for updates automatically.

## Features

- Displays the BTC price in USD, EUR, GBP, JPY, CAD, or AUD.
- Click the status bar item or run **Bitcoin Bar: Refresh Price** to update it.
- Configure the currency and refresh interval in Settings.
- Uses the public currency API; no account or API key is required.

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `bitcoinBar.currency` | `USD` | Display currency. |
| `bitcoinBar.refreshIntervalMinutes` | `5` | Refresh interval from 1 to 60 minutes. |

## Requirements

Visual Studio Code 1.148 or later and an internet connection.

## Development

Run `npm install`, `npm test`, and `npm run compile` from this directory.
