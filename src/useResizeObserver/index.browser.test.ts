import {renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it, vi} from 'vite-plus/test';
import {useResizeObserver} from '../index.js';
import {expectCallArgs} from '../util/testing/test-helpers.js';

describe('useResizeObserver', () => {
	it('should report each new size of the element', async () => {
		const div = document.createElement('div');
		div.style.cssText = 'width: 100px; height: 50px';
		document.body.append(div);
		const spy = vi.fn();

		await renderHook(() => {
			useResizeObserver(div, spy);
		});
		await vi.waitFor(() => {
			expect(expectCallArgs(spy)[0]).toMatchObject({target: div, contentRect: {width: 100, height: 50}});
		});

		div.style.width = '200px';
		await vi.waitFor(() => {
			expect(expectCallArgs(spy, 1)[0]).toMatchObject({target: div, contentRect: {width: 200, height: 50}});
		});
	});

	it('should react only to changes of the requested box model', async () => {
		const div = document.createElement('div');
		div.style.cssText = 'position: absolute; left: 0; width: 100.25px; height: 50px';
		document.body.append(div);
		const contentSpy = vi.fn();
		const devicePixelSpy = vi.fn();
		const borderSpy = vi.fn();

		await renderHook(() => {
			useResizeObserver(div, contentSpy);
			useResizeObserver(div, devicePixelSpy, true, 'device-pixel-content-box');
			useResizeObserver(div, borderSpy, true, 'border-box');
		});
		await vi.waitFor(() => {
			expect(borderSpy).toHaveBeenCalledTimes(1);
		});

		div.style.padding = '10px';
		await vi.waitFor(() => {
			expect(borderSpy).toHaveBeenCalledTimes(2);
		});
		expect(contentSpy).toHaveBeenCalledTimes(1);
		expect(devicePixelSpy).toHaveBeenCalledTimes(1);

		// The size stays the same, but at this offset it covers one more device pixel.
		div.style.left = '0.4px';
		await vi.waitFor(() => {
			expect(devicePixelSpy).toHaveBeenCalledTimes(2);
		});
		expect(contentSpy).toHaveBeenCalledTimes(1);
		expect(borderSpy).toHaveBeenCalledTimes(2);
	});
});
