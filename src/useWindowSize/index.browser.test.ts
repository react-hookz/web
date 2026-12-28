import {renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it, vi} from 'vite-plus/test';
import {page} from 'vite-plus/test/browser';
import {useWindowSize} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useWindowSize', () => {
	it('should follow the viewport', async () => {
		await page.viewport(800, 400);
		const {result} = await renderHook(() => useWindowSize());
		expect(expectResultValue(result)).toEqual({width: 800, height: 400});

		await page.viewport(500, 600);
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toEqual({width: 500, height: 600});
		});
	});
});
