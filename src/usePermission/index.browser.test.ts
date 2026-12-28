import {renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it, vi} from 'vite-plus/test';
import {cdp} from 'vite-plus/test/browser';
import {usePermission} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

async function setGeolocationPermission(setting: PermissionState): Promise<void> {
	// Without the context of the page, Chromium changes the permission in its default context.
	const {targetInfo} = await cdp().send('Target.getTargetInfo');

	await cdp().send('Browser.setPermission', {...targetInfo, permission: {name: 'geolocation'}, setting});
}

describe('usePermission', () => {
	it('should follow the decision of the user', async () => {
		await setGeolocationPermission('prompt');
		const {result} = await renderHook(() => usePermission({name: 'geolocation'}));
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toBe('prompt');
		});

		await setGeolocationPermission('granted');
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toBe('granted');
		});

		await setGeolocationPermission('denied');
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toBe('denied');
		});
	});
});
