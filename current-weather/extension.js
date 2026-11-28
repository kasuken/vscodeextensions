const vscode = require("vscode");
const { describeWeather } = require("./weather-data");

async function fetchJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`Weather service returned HTTP ${response.status}`);
  }
  return response.json();
}

async function getLocation() {
  const location = await fetchJson("https://ipapi.co/json/");
  if (location.error || !Number.isFinite(location.latitude) || !Number.isFinite(location.longitude)) {
    throw new Error("Could not determine location from your IP address");
  }
  return location;
}

async function updateWeather(statusBar) {
  statusBar.text = "$(sync~spin) Current weather";
  statusBar.tooltip = "Looking up your approximate location and current weather…";
  statusBar.show();

  try {
    const location = await getLocation();
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.search = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      current: "temperature_2m,weather_code",
      temperature_unit: "celsius",
      timezone: "auto",
    }).toString();
    const forecast = await fetchJson(url.toString());
    if (
      !forecast.current ||
      !Number.isFinite(forecast.current.temperature_2m) ||
      !Number.isInteger(forecast.current.weather_code)
    ) {
      throw new Error("Weather service returned invalid current conditions");
    }
    const [icon, description] = describeWeather(forecast.current.weather_code);
    const city = location.city || location.region || "your location";

    statusBar.text = `${icon} ${Math.round(forecast.current.temperature_2m)}°C · ${city}`;
    statusBar.tooltip = `${description} near ${city} (estimated from IP location). Click to refresh.`;
  } catch (error) {
    statusBar.text = "$(warning) Weather unavailable";
    statusBar.tooltip = error instanceof Error ? error.message : String(error);
  }
}

function activate(context) {
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, -9);
  statusBar.command = "current-weather.updateWeather";
  context.subscriptions.push(statusBar);

  context.subscriptions.push(
    vscode.commands.registerCommand("current-weather.updateWeather", () => updateWeather(statusBar))
  );

  const timer = setInterval(() => void updateWeather(statusBar), 30 * 60_000);
  context.subscriptions.push({ dispose: () => clearInterval(timer) });
  void updateWeather(statusBar);
}

function deactivate() {}

module.exports = { activate, deactivate };
