const assert = require("node:assert/strict");
const test = require("node:test");
const { isValidIpAddress } = require("../ip-utils");

test("accepts valid IPv4 and IPv6 addresses", () => {
  assert.equal(isValidIpAddress("192.0.2.1"), true);
  assert.equal(isValidIpAddress("2001:db8::1"), true);
});

test("rejects malformed or non-string addresses", () => {
  assert.equal(isValidIpAddress("999.0.2.1"), false);
  assert.equal(isValidIpAddress("not an ip"), false);
  assert.equal(isValidIpAddress(null), false);
});
