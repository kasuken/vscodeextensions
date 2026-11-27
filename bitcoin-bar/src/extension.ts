import * as vscode from "vscode";

const currencies = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD"] as const;
type Currency = (typeof currencies)[number];

export function extractPrice(
  data: unknown,
  currency: Currency
): number {
  const rates =
    data && typeof data === "object" && "btc" in data ? data.btc : undefined;
  const key = currency.toLowerCase();
  const price =
    rates && typeof rates === "object" && key in rates
      ? (rates as Record<string, unknown>)[key]
      : undefined;
  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    throw new Error("Price service returned an invalid price");
  }
  return price;
}

export async function fetchBitcoinPrice(currency: Currency): Promise<number> {
  const response = await fetch(
    "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/btc.json",
    { signal: AbortSignal.timeout(10_000) }
  );
  if (!response.ok) {
    throw new Error(`Price service returned HTTP ${response.status}`);
  }

  return extractPrice(await response.json(), currency);
}

export function formatPrice(price: number, currency: Currency): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(price);
}

export function activate(context: vscode.ExtensionContext): void {
  const statusBar = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    -20
  );
  statusBar.command = "bitcoin-bar.refreshPrice";
  context.subscriptions.push(statusBar);

  const refresh = async (): Promise<void> => {
    const config = vscode.workspace.getConfiguration("bitcoinBar");
    const currencySetting = config.get<unknown>("currency", "USD");
    const configuredCurrency =
      typeof currencySetting === "string" ? currencySetting.trim().toUpperCase() : "";
    const currency = currencies.find((candidate) => candidate === configuredCurrency);
    if (!currency) {
      statusBar.text = "$(warning) Unsupported currency";
      statusBar.tooltip = `Bitcoin Bar does not support ${String(currencySetting)}.`;
      statusBar.show();
      return;
    }

    statusBar.text = "$(sync~spin) BTC";
    statusBar.tooltip = "Updating Bitcoin price…";
    statusBar.show();

    try {
      const price = await fetchBitcoinPrice(currency);
      statusBar.text = `$(graph-line) BTC ${formatPrice(price, currency)}`;
      statusBar.tooltip = `Bitcoin price in ${currency}. Click to refresh.`;
    } catch (error) {
      statusBar.text = "$(warning) BTC unavailable";
      statusBar.tooltip = error instanceof Error ? error.message : String(error);
    }
  };

  context.subscriptions.push(
    vscode.commands.registerCommand("bitcoin-bar.refreshPrice", refresh)
  );

  let timer: ReturnType<typeof setInterval>;
  const scheduleRefresh = (): void => {
    clearInterval(timer);
    const configuredMinutes = vscode.workspace
      .getConfiguration("bitcoinBar")
      .get<number>("refreshIntervalMinutes", 5);
    const minutes = Number.isFinite(configuredMinutes)
      ? Math.min(60, Math.max(1, configuredMinutes))
      : 5;
    timer = setInterval(() => void refresh(), minutes * 60_000);
  };
  scheduleRefresh();
  context.subscriptions.push({ dispose: () => clearInterval(timer) });
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("bitcoinBar")) {
        scheduleRefresh();
        void refresh();
      }
    })
  );

  void refresh();
}

export function deactivate(): void {}
