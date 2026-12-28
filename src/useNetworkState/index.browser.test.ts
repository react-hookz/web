import {act, renderHook} from '@ver0/react-hooks-testing';
import {afterEach, describe, expect, it, vi} from 'vite-plus/test';
import {cdp} from 'vite-plus/test/browser';
import {useNetworkState} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

const ONLINE = {offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1};

describe('useNetworkState', () => {
	afterEach(async () => {
		await cdp().send('Network.overrideNetworkState', ONLINE);
	});

	it('should keep the previous state when the browser goes offline and online', async () => {
		const {result} = await renderHook(() => useNetworkState());
		expect(expectResultValue(result)).toMatchObject({online: true, previous: undefined});

		// Chromium fires `change` on the connection before `offline` and `online`, and the hook handles both.
		await act(async () => {
			const isOffline = new Promise((resolve) => {
				globalThis.addEventListener('offline', resolve, {once: true});
			});
			await cdp().send('Network.overrideNetworkState', {...ONLINE, offline: true});
			await isOffline;
		});
		expect(expectResultValue(result)).toMatchObject({online: false, previous: true});

		await act(async () => {
			const isOnline = new Promise((resolve) => {
				globalThis.addEventListener('online', resolve, {once: true});
			});
			await cdp().send('Network.overrideNetworkState', ONLINE);
			await isOnline;
		});
		expect(expectResultValue(result)).toMatchObject({online: true, previous: false});
	});

	it('should follow the quality of the connection', async () => {
		const {result} = await renderHook(() => useNetworkState());
		expect(expectResultValue(result)).toMatchObject({effectiveType: '4g'});

		await cdp().send('Network.overrideNetworkState', {...ONLINE, latency: 900});
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toMatchObject({online: true, previous: undefined, effectiveType: '3g'});
		});
	});
});
