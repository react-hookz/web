import {act, renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it} from 'vite-plus/test';
import {usePermission} from '../index.js';
import {permissions} from '../util/testing/fakes/permissions.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('usePermission', () => {
	it('should be defined', async () => {
		expect(usePermission).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => usePermission({name: 'geolocation'}));
		expect(result.error).toBeUndefined();
	});

	it('should go from `not-requested` through `requested` to the permission state', async () => {
		const {result} = await renderHook(() => usePermission({name: 'geolocation'}));

		expect(result.all.map((render) => expectResultValue(render))).toEqual(['not-requested', 'requested', 'prompt']);
	});

	it('should request permission state from `navigator.permissions.query`', async () => {
		await renderHook(() => usePermission({name: 'geolocation'}));
		expect(navigator.permissions.query).toHaveBeenCalledExactlyOnceWith({name: 'geolocation'});
	});

	it('should update hook state on permission state change', async () => {
		const {result} = await renderHook(() => usePermission({name: 'geolocation'}));

		await act(async () => {
			permissions.set('geolocation', 'granted');
		});
		expect(result.value).toBe('granted');

		await act(async () => {
			permissions.set('geolocation', 'denied');
		});
		expect(result.value).toBe('denied');
	});

	it('should stop listening on unmount', async () => {
		const {unmount} = await renderHook(() => usePermission({name: 'geolocation'}));
		expect(permissions.listenerCount('geolocation')).toBe(1);

		await unmount();
		expect(permissions.listenerCount('geolocation')).toBe(0);
	});
});
