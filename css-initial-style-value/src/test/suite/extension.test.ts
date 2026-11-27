import * as assert from 'assert';
import { before } from 'mocha';

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import * as vscode from 'vscode';
import { buildHoverText, getInitialValue } from '../../extension';

suite('Extension Test Suite', () => {
	before(() => {
		vscode.window.showInformationMessage('Start all tests.');
	});

	test('returns the initial value for a known CSS property', () => {
		assert.ok(getInitialValue('color'));
	});

	test('ignores unknown CSS properties', () => {
		assert.strictEqual(getInitialValue('not-a-css-property'), undefined);
	});

	test('formats an MDN link as valid markdown', () => {
		assert.match(
			buildHoverText('initial', 'https://developer.mozilla.org/docs/Web/CSS/color').value,
			/\[Read more on MDN\]\(https:\/\/developer\.mozilla\.org\/docs\/Web\/CSS\/color\)/
		);
	});
});
