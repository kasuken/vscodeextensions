const assert = require("node:assert/strict");
const test = require("node:test");
const { describeWeather } = require("../weather-data");

test("describes known Open-Meteo weather codes", () => {
  assert.deepEqual(describeWeather(0), ["☀️", "Clear sky"]);
  assert.deepEqual(describeWeather(95), ["⛈️", "Thunderstorm"]);
});

test("uses a safe label for unrecognized weather codes", () => {
  assert.deepEqual(describeWeather(999), ["🌡️", "Current conditions"]);
});
