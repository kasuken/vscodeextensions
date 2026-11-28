import * as assert from 'assert';

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import * as vscode from 'vscode';
import { formatTemperature } from '../../extension';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	test('formats Celsius and Fahrenheit temperatures', () => {
		assert.strictEqual(formatTemperature(0, 'celsius'), '0°C');
		assert.strictEqual(formatTemperature(0, 'fahrenheit'), '32°F');
	});

	test('rejects unsupported temperature units', () => {
		assert.throws(() => formatTemperature(0, 'kelvin'), /Unsupported temperature unit/);
	});
});
