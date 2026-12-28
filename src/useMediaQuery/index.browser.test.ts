import {renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it, vi} from 'vite-plus/test';
import {cdp, page} from 'vite-plus/test/browser';
import {useMediaQuery} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useMediaQuery', () => {
	it('should follow the viewport', async () => {
		await page.viewport(800, 600);
		const {result} = await renderHook(() => useMediaQuery('(max-width: 600px)'));
		expect(expectResultValue(result)).toBe(false);

		await page.viewport(600, 600);
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toBe(true);
		});

		await page.viewport(601, 600);
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toBe(false);
		});
	});

	it('should follow the preferences of the user', async () => {
		const setColorScheme = async (value: string) =>
			cdp().send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-color-scheme', value}]});

		await setColorScheme('light');
		const {result} = await renderHook(() => useMediaQuery('(prefers-color-scheme: dark)'));
		expect(expectResultValue(result)).toBe(false);

		await setColorScheme('dark');
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toBe(true);
		});
	});
});
