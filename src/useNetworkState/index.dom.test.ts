import {act, renderHook} from '@ver0/react-hooks-testing';
import {useRef} from 'react';
import {describe, expect, it} from 'vite-plus/test';
import {useNetworkState} from '../index.js';
import {network} from '../util/testing/fakes/network.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useNetworkState', () => {
	it('should be defined', async () => {
		expect(useNetworkState).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => useNetworkState());
		expectResultValue(result);
	});

	it('should return an object of certain structure', async () => {
		const hook = await renderHook(() => useNetworkState(), {initialProps: false});
		const value = expectResultValue(hook.result);

		expect(typeof value).toEqual('object');
		expect(Object.keys(value)).toEqual([
			'online',
			'previous',
			'since',
			'downlink',
			'downlinkMax',
			'effectiveType',
			'rtt',
			'saveData',
			'type',
		]);
	});

	it('should rerender in case of online or offline events emitted on window', async () => {
		const hook = await renderHook(
			() => {
				const renderCount = useRef(0);
				return [useNetworkState(), ++renderCount.current];
			},
			{initialProps: false},
		);
		let value = expectResultValue(hook.result);

		expect(value[1]).toBe(1);
		const previousNWState = value[0];

		await act(async () => {
			globalThis.dispatchEvent(new Event('online'));
		});
		value = expectResultValue(hook.result);
		expect(value[1]).toBe(2);
		expect(value[0]).not.toBe(previousNWState);
	});

	it('should return the state of the connection', async () => {
		const {result} = await renderHook(() => useNetworkState());

		expect(expectResultValue(result)).toMatchObject({
			online: true,
			downlink: 10,
			downlinkMax: 100,
			effectiveType: '4g',
			rtt: 50,
			saveData: false,
			type: 'wifi',
		});
	});

	it('should update when the connection changes', async () => {
		const {result} = await renderHook(() => useNetworkState());

		await act(async () => {
			network.setConnection({effectiveType: '2g', saveData: true, type: 'cellular'});
		});

		expect(expectResultValue(result)).toMatchObject({
			online: true,
			previous: undefined,
			downlink: 10,
			effectiveType: '2g',
			saveData: true,
			type: 'cellular',
		});
	});

	it('should update when the browser goes offline and online', async () => {
		const {result} = await renderHook(() => useNetworkState());

		await act(async () => {
			network.goOffline();
		});
		expect(expectResultValue(result).online).toBe(false);

		await act(async () => {
			network.goOnline();
		});
		expect(expectResultValue(result).online).toBe(true);
	});

	it('should keep `previous` until `online` changes again', async () => {
		const {result} = await renderHook(() => useNetworkState());

		await act(async () => {
			network.goOffline();
		});
		expect(expectResultValue(result)).toMatchObject({online: false, previous: true});

		await act(async () => {
			network.setConnection({rtt: 100});
		});
		expect(expectResultValue(result)).toMatchObject({online: false, previous: true});

		await act(async () => {
			network.goOnline();
		});
		expect(expectResultValue(result)).toMatchObject({online: true, previous: false});
	});
});
