import * as assert from 'assert';

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import { extractPrice, fetchBitcoinPrice } from '../../extension';

suite('Extension Test Suite', () => {
	test('requests BTC rates and uses the selected currency', async () => {
		const originalFetch = globalThis.fetch;
		try {
			globalThis.fetch = async (input) => {
				assert.match(String(input), /\/currencies\/btc\.json$/);
				return Response.json({ date: '2026-11-27', btc: { usd: 123.45, eur: 105.12 } });
			};
			assert.strictEqual(await fetchBitcoinPrice('EUR'), 105.12);
		} finally {
			globalThis.fetch = originalFetch;
		}
	});

	test('rejects invalid prices', () => {
		assert.throws(() => extractPrice({ btc: { usd: 0 } }, 'USD'), /invalid price/);
		assert.throws(() => extractPrice({ btc: { usd: '123' } }, 'USD'), /invalid price/);
		assert.throws(() => extractPrice(null, 'USD'), /invalid price/);
	});
});
