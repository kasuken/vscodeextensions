import * as vscode from "vscode";

interface GeocodingResult {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

interface ForecastResponse {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
    is_day: number;
  };
}

const weatherDescriptions: Record<number, { icon: string; label: string }> = {
  0: { icon: "☀️", label: "Clear sky" },
  1: { icon: "🌤️", label: "Mainly clear" },
  2: { icon: "⛅", label: "Partly cloudy" },
  3: { icon: "☁️", label: "Overcast" },
  45: { icon: "🌫️", label: "Fog" },
  48: { icon: "🌫️", label: "Rime fog" },
  51: { icon: "🌦️", label: "Light drizzle" },
  53: { icon: "🌦️", label: "Drizzle" },
  55: { icon: "🌧️", label: "Heavy drizzle" },
  56: { icon: "🌧️", label: "Freezing drizzle" },
  57: { icon: "🌧️", label: "Heavy freezing drizzle" },
  61: { icon: "🌧️", label: "Light rain" },
  63: { icon: "🌧️", label: "Rain" },
  65: { icon: "🌧️", label: "Heavy rain" },
  66: { icon: "🌧️", label: "Freezing rain" },
  67: { icon: "🌧️", label: "Heavy freezing rain" },
  71: { icon: "🌨️", label: "Light snow" },
  73: { icon: "🌨️", label: "Snow" },
  75: { icon: "❄️", label: "Heavy snow" },
  77: { icon: "❄️", label: "Snow grains" },
  80: { icon: "🌦️", label: "Rain showers" },
  81: { icon: "🌧️", label: "Rain showers" },
  82: { icon: "⛈️", label: "Heavy rain showers" },
  85: { icon: "🌨️", label: "Snow showers" },
  86: { icon: "❄️", label: "Heavy snow showers" },
  95: { icon: "⛈️", label: "Thunderstorm" },
  96: { icon: "⛈️", label: "Thunderstorm with hail" },
  97: { icon: "⛈️", label: "Heavy thunderstorm" },
  99: { icon: "⛈️", label: "Thunderstorm with heavy hail" },
};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`Weather service returned HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

export function formatTemperature(celsius: number, unit: string): string {
  if (!Number.isFinite(celsius)) {
    throw new Error("Temperature must be a finite number");
  }
  if (unit !== "celsius" && unit !== "fahrenheit") {
    throw new Error(`Unsupported temperature unit: ${unit}`);
  }
  const temperature = unit === "fahrenheit" ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(temperature)}°${unit === "fahrenheit" ? "F" : "C"}`;
}

export function activate(context: vscode.ExtensionContext): void {
  const statusBar = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    -10
  );
  statusBar.command = "WeatherBar.updateConfiguration";
  context.subscriptions.push(statusBar);

  const refresh = async (): Promise<void> => {
    const config = vscode.workspace.getConfiguration("WeatherBar");
    const locationSetting = config.get<unknown>("location", "");
    if (typeof locationSetting !== "string") {
      statusBar.text = "$(warning) Invalid weather location";
      statusBar.tooltip = "WeatherBar.location must be a city name.";
      statusBar.show();
      return;
    }
    const location = locationSetting.trim();
    if (!location) {
      statusBar.text = "$(location) Set weather location";
      statusBar.tooltip = "Click to choose a city.";
      statusBar.show();
      return;
    }

    statusBar.text = "$(sync~spin) Weather";
    statusBar.tooltip = `Updating weather for ${location}…`;
    statusBar.show();

    try {
      const geocodingUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
      geocodingUrl.search = new URLSearchParams({
        name: location,
        count: "1",
        language: "en",
        format: "json",
      }).toString();
      const geocoding = await fetchJson<GeocodingResponse>(geocodingUrl.toString());
      const place = geocoding.results?.[0];
      if (
        !place ||
        !Number.isFinite(place.latitude) ||
        !Number.isFinite(place.longitude)
      ) {
        throw new Error(`No matching city found for "${location}"`);
      }

      const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
      forecastUrl.search = new URLSearchParams({
        latitude: String(place.latitude),
        longitude: String(place.longitude),
        current: "temperature_2m,apparent_temperature,weather_code,is_day",
        temperature_unit: "celsius",
        timezone: "auto",
      }).toString();
      const forecast = await fetchJson<ForecastResponse>(forecastUrl.toString());
      if (
        !forecast.current ||
        !Number.isFinite(forecast.current.temperature_2m) ||
        !Number.isFinite(forecast.current.apparent_temperature) ||
        !Number.isInteger(forecast.current.weather_code)
      ) {
        throw new Error("Weather service returned invalid current conditions");
      }
      const conditions = weatherDescriptions[forecast.current.weather_code] ?? {
        icon: "🌡️",
        label: "Current conditions",
      };
      const unit = config.get<string>("temperatureUnit", "celsius");
      const current = formatTemperature(forecast.current.temperature_2m, unit);
      const feelsLike = formatTemperature(forecast.current.apparent_temperature, unit);
      statusBar.text = `${conditions.icon} ${current} · ${place.name}`;
      statusBar.tooltip = `${conditions.label}; feels like ${feelsLike}. Click to change location.`;
    } catch (error) {
      statusBar.text = "$(warning) Weather unavailable";
      statusBar.tooltip = error instanceof Error ? error.message : String(error);
    }
  };

  const setLocation = async (): Promise<void> => {
    const config = vscode.workspace.getConfiguration("WeatherBar");
    const location = await vscode.window.showInputBox({
      prompt: "Enter a city to show its current weather",
      placeHolder: "e.g. London",
      value: config.get<string>("location", ""),
      ignoreFocusOut: true,
    });
    if (location === undefined) {
      return;
    }
    await config.update("location", location.trim(), vscode.ConfigurationTarget.Global);
    await refresh();
  };

  context.subscriptions.push(
    vscode.commands.registerCommand("WeatherBar.updateConfiguration", setLocation),
    vscode.commands.registerCommand("weatherBar.refreshWeather", refresh)
  );

  let timer: ReturnType<typeof setInterval>;
  const scheduleRefresh = (): void => {
    clearInterval(timer);
    const configuredMinutes = vscode.workspace
      .getConfiguration("WeatherBar")
      .get<number>("refreshIntervalMinutes", 15);
    const minutes = Number.isFinite(configuredMinutes)
      ? Math.min(60, Math.max(5, configuredMinutes))
      : 15;
    timer = setInterval(() => void refresh(), minutes * 60_000);
  };
  scheduleRefresh();
  context.subscriptions.push({ dispose: () => clearInterval(timer) });
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("WeatherBar")) {
        scheduleRefresh();
        void refresh();
      }
    })
  );

  void refresh();
}

export function deactivate(): void {}
