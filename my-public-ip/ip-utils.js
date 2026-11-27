const { isIP } = require("node:net");

function isValidIpAddress(address) {
  return typeof address === "string" && isIP(address) !== 0;
}

module.exports = { isValidIpAddress };
