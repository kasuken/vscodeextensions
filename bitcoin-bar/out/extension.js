"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractPrice = extractPrice;
exports.fetchBitcoinPrice = fetchBitcoinPrice;
exports.formatPrice = formatPrice;
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const currencies = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD"];
function extractPrice(data, currency) {
    const rates = data && typeof data === "object" && "btc" in data ? data.btc : undefined;
    const key = currency.toLowerCase();
    const price = rates && typeof rates === "object" && key in rates
        ? rates[key]
        : undefined;
    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
        throw new Error("Price service returned an invalid price");
    }
    return price;
}
async function fetchBitcoinPrice(currency) {
    const response = await fetch("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/btc.json", { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) {
        throw new Error(`Price service returned HTTP ${response.status}`);
    }
    return extractPrice(await response.json(), currency);
}
function formatPrice(price, currency) {
    return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format(price);
}
function activate(context) {
    const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, -20);
    statusBar.command = "bitcoin-bar.refreshPrice";
    context.subscriptions.push(statusBar);
    const refresh = async () => {
        const config = vscode.workspace.getConfiguration("bitcoinBar");
        const currencySetting = config.get("currency", "USD");
        const configuredCurrency = typeof currencySetting === "string" ? currencySetting.trim().toUpperCase() : "";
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
        }
        catch (error) {
            statusBar.text = "$(warning) BTC unavailable";
            statusBar.tooltip = error instanceof Error ? error.message : String(error);
        }
    };
    context.subscriptions.push(vscode.commands.registerCommand("bitcoin-bar.refreshPrice", refresh));
    let timer;
    const scheduleRefresh = () => {
        clearInterval(timer);
        const configuredMinutes = vscode.workspace
            .getConfiguration("bitcoinBar")
            .get("refreshIntervalMinutes", 5);
        const minutes = Number.isFinite(configuredMinutes)
            ? Math.min(60, Math.max(1, configuredMinutes))
            : 5;
        timer = setInterval(() => void refresh(), minutes * 60_000);
    };
    scheduleRefresh();
    context.subscriptions.push({ dispose: () => clearInterval(timer) });
    context.subscriptions.push(vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration("bitcoinBar")) {
            scheduleRefresh();
            void refresh();
        }
    }));
    void refresh();
}
function deactivate() { }
//# sourceMappingURL=extension.js.map