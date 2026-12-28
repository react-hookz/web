import {renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it, vi} from 'vite-plus/test';
import {page} from 'vite-plus/test/browser';
import {useScreenOrientation} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useScreenOrientation', () => {
	it('should follow the viewport', async () => {
		await page.viewport(800, 400);
		const {result} = await renderHook(() => useScreenOrientation());
		expect(expectResultValue(result)).toBe('landscape');

		await page.viewport(400, 800);
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toBe('portrait');
		});
	});
});
