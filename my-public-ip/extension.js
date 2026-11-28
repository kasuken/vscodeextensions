const vscode = require("vscode");
const { isValidIpAddress } = require("./ip-utils");

async function fetchPublicIp() {
  const response = await fetch("https://api64.ipify.org?format=json", {
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`IP service returned HTTP ${response.status}`);
  }

  const result = await response.json();
  if (!isValidIpAddress(result?.ip)) {
    throw new Error("IP service returned an invalid address");
  }
  return result.ip;
}

async function updateIp(statusBar) {
  statusBar.text = "$(sync~spin) Public IP";
  statusBar.tooltip = "Looking up your public IP address…";
  statusBar.show();

  try {
    const ip = await fetchPublicIp();
    statusBar.text = `$(radio-tower) ${ip}`;
    statusBar.tooltip = "Click to view IP details. Your IP is fetched from ipify.";
  } catch (error) {
    statusBar.text = "$(warning) Public IP unavailable";
    statusBar.tooltip = error instanceof Error ? error.message : String(error);
  }
}

function activate(context) {
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, -8);
  statusBar.command = "mypublicip.openMyIpSite";
  context.subscriptions.push(statusBar);

  context.subscriptions.push(
    vscode.commands.registerCommand("mypublicip.updateMyIp", () => updateIp(statusBar)),
    vscode.commands.registerCommand("mypublicip.openMyIpSite", () =>
      vscode.env.openExternal(vscode.Uri.parse("https://whatismyip.com/"))
    )
  );

  const timer = setInterval(() => void updateIp(statusBar), 60 * 60_000);
  context.subscriptions.push({ dispose: () => clearInterval(timer) });
  void updateIp(statusBar);
}

function deactivate() {}

module.exports = { activate, deactivate, fetchPublicIp };
